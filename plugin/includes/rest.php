<?php
/**
 * The REST routes the tools already call, under /wp-json/msp/v1/:
 *   submit      My Spain Plan results
 *   tool        results from the other 16 tools
 *   rate-watch  Money Transfer rate alerts (see rate-watch.php)
 * Each route checks the honeypot, limits repeat requests, validates the fields and sends to Brevo with the key held on the server.
 * Never stored or sent: health condition answers, criminal record answers, passport details, dates of birth and uploads. The tools do not collect them; a request that carries them is refused.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'rest_api_init', function () {
	foreach ( array( 'submit', 'tool', 'rate-watch' ) as $route ) {
		register_rest_route( 'msp/v1', '/' . $route, array(
			'methods'             => 'POST',
			'callback'            => function ( WP_REST_Request $req ) use ( $route ) {
				return sandtons_tools_rest( $req, $route );
			},
			'permission_callback' => '__return_true',
		) );
	}
} );

function sandtons_tools_reply( $ok, $code = 200, $error = '' ) {
	$b = array( 'ok' => (bool) $ok );
	if ( $error ) {
		$b['error'] = $error;
	}
	return new WP_REST_Response( $b, $code );
}

function sandtons_tools_client_ip() {
	foreach ( array( 'HTTP_CF_CONNECTING_IP', 'REMOTE_ADDR' ) as $k ) {
		if ( ! empty( $_SERVER[ $k ] ) ) {
			return sanitize_text_field( wp_unslash( $_SERVER[ $k ] ) );
		}
	}
	return '';
}

/* at most $max requests per route and visitor in 10 minutes */
function sandtons_tools_rate_ok( $route, $max ) {
	$key = 'sk_tools_rl_' . md5( $route . '|' . sandtons_tools_client_ip() );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) {
		return false;
	}
	set_transient( $key, $n + 1, 10 * MINUTE_IN_SECONDS );
	return true;
}

/* refuse the answers the tools must never send: health conditions, criminal records, passport details, dates of birth, uploads; and very long values */
function sandtons_tools_has_forbidden( $v, $depth = 0 ) {
	if ( $depth > 6 ) {
		return true;
	}
	if ( is_string( $v ) ) {
		return strlen( $v ) > 5000;
	}
	if ( ! is_array( $v ) ) {
		return false;
	}
	foreach ( $v as $k => $x ) {
		if ( is_string( $k ) && preg_match( '/^(health_?conditions?|medical_?conditions?|medical_?history|criminal\w*|convictions?|passport\w*|date_?of_?birth|dob|birth_?date|uploads?|attachments?|files?)$/i', $k ) ) {
			return true;
		}
		if ( sandtons_tools_has_forbidden( $x, $depth + 1 ) ) {
			return true;
		}
	}
	return false;
}

/* params can only hold plain values and lists of them (what the email templates use) */
function sandtons_tools_clean( $v, $depth = 0 ) {
	if ( is_array( $v ) ) {
		$out = array();
		foreach ( $v as $k => $x ) {
			$out[ is_int( $k ) ? $k : preg_replace( '/[^A-Za-z0-9_]/', '', (string) $k ) ] = $depth < 5 ? sandtons_tools_clean( $x, $depth + 1 ) : '';
		}
		return $out;
	}
	if ( is_bool( $v ) || is_int( $v ) || is_float( $v ) || null === $v ) {
		return $v;
	}
	return sanitize_textarea_field( (string) $v );
}

function sandtons_tools_rest( WP_REST_Request $req, $route ) {
	$raw = (string) $req->get_body();
	if ( strlen( $raw ) > 200000 ) {
		return sandtons_tools_reply( false, 413, 'too_large' );
	}
	$b = json_decode( $raw, true );
	if ( ! is_array( $b ) ) {
		return sandtons_tools_reply( false, 400, 'bad_request' );
	}
	/* a filled honeypot or a form sent in under 2.5 seconds is a robot: answer "ok" and do nothing */
	if ( ! empty( $b['hp'] ) || ( isset( $b['t'] ) && (int) $b['t'] < 2500 ) ) {
		sandtons_tools_log( array( 'route' => $route, 'result' => 'dropped (honeypot or too fast)' ) );
		return sandtons_tools_reply( true );
	}
	if ( ! sandtons_tools_rate_ok( $route, 'rate-watch' === $route ? 5 : 8 ) ) {
		return sandtons_tools_reply( false, 429, 'too_many' );
	}
	if ( sandtons_tools_has_forbidden( $b ) ) {
		sandtons_tools_log( array( 'route' => $route, 'result' => 'refused: a field the tools must never send' ) );
		return sandtons_tools_reply( false, 400, 'not_accepted' );
	}
	$email = isset( $b['email'] ) ? sanitize_email( (string) $b['email'] ) : '';
	if ( ! is_email( $email ) ) {
		return sandtons_tools_reply( false, 400, 'email' );
	}
	$first = isset( $b['first'] ) ? mb_substr( sanitize_text_field( (string) $b['first'] ), 0, 60 ) : '';

	if ( 'rate-watch' === $route ) {
		return sandtons_tools_rate_watch_add( $email, $first, $b );
	}

	$s    = sandtons_tools_settings();
	$reg  = sandtons_tools_registry();
	$tool = 'submit' === $route ? 'msp' : ( isset( $b['tool'] ) ? sanitize_key( (string) $b['tool'] ) : '' );
	if ( 'tool' === $route && ( ! isset( $reg[ $tool ] ) || 'msp' === $tool ) ) {
		return sandtons_tools_reply( false, 400, 'tool' );
	}
	$params = sandtons_tools_clean( isset( $b['params'] ) && is_array( $b['params'] ) ? $b['params'] : array() );
	$fields = sandtons_tools_clean( isset( $b['fields'] ) && is_array( $b['fields'] ) ? $b['fields'] : array() );
	$params['first_name'] = isset( $params['first_name'] ) && '' !== $params['first_name'] ? $params['first_name'] : $first;
	$params['tool_id']    = $tool;
	$params['fields']     = $fields;

	$lists = array();
	if ( ! empty( $b['updates'] ) && $s['list_updates'] ) {
		$lists[] = (int) $s['list_updates'];
	}
	$early = ! empty( $b['early_access'] );
	if ( $early && $s['list_early_access'] ) {
		$lists[] = (int) $s['list_early_access'];
	}
	$per  = sandtons_tools_parse_lines( $s['template_per_tool'] );
	$tpl  = 'msp' === $tool ? (int) $s['template_msp'] : ( isset( $per[ $tool ] ) ? (int) $per[ $tool ] : (int) $s['template_tool'] );
	$tags = array( 'tool:' . $tool );
	if ( $early && $s['tag_early_access'] ) {
		$tags[] = $s['tag_early_access'];
	}

	if ( 'live' !== $s['brevo_mode'] ) {
		sandtons_tools_log( array( 'route' => $route, 'tool' => $tool, 'email' => sandtons_tools_mask( $email ), 'updates' => ! empty( $b['updates'] ), 'early_access' => $early,
			'lists' => $lists, 'template' => $tpl, 'fields' => count( $fields ), 'params' => count( $params ), 'result' => 'test mode: not sent' ) );
		return sandtons_tools_reply( true );
	}
	if ( ! $tpl ) {
		sandtons_tools_log( array( 'route' => $route, 'tool' => $tool, 'result' => 'no template id set' ) );
		return sandtons_tools_reply( false, 503, 'not_configured' );
	}
	$c = sandtons_tools_brevo_contact( $email, $first, $lists );
	$m = sandtons_tools_brevo_send( $tpl, $email, $first, $params, $tags );
	if ( true !== $m ) {
		sandtons_tools_log( array( 'route' => $route, 'tool' => $tool, 'email' => sandtons_tools_mask( $email ), 'result' => 'Brevo email failed', 'code' => $m['code'], 'message' => isset( $m['body']['message'] ) ? $m['body']['message'] : '' ) );
		return sandtons_tools_reply( false, 502, 'send' );
	}
	if ( true !== $c ) {
		sandtons_tools_log( array( 'route' => $route, 'tool' => $tool, 'email' => sandtons_tools_mask( $email ), 'result' => 'email sent, contact update failed', 'code' => $c['code'] ) );
	}
	return sandtons_tools_reply( true );
}
