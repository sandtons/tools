<?php
/**
 * Money Transfer rate watch. The tool sends { email, first, cur, target, now }: "email me when one <cur> buys EUR <target> or more".
 * Twice a day the site reads the European Central Bank reference rates (published each working day) and emails each watcher once, then forgets the watch.
 * A watch is kept at most 180 days. Stored: email, first name, currency, target rate, date. Nothing else.
 */

defined( 'ABSPATH' ) || exit;

const SANDTONS_TOOLS_WATCHES = 'sandtons_tools_watches';

function sandtons_tools_watches() {
	$w = get_option( SANDTONS_TOOLS_WATCHES, array() );
	return is_array( $w ) ? $w : array();
}

function sandtons_tools_rate_watch_add( $email, $first, $b ) {
	if ( ! sandtons_tools_setting( 'rate_watch' ) ) {
		return sandtons_tools_reply( false, 503, 'off' );
	}
	$cur    = isset( $b['cur'] ) ? strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) $b['cur'] ) ) : '';
	$target = isset( $b['target'] ) ? (float) $b['target'] : 0;
	if ( 3 !== strlen( $cur ) || 'EUR' === $cur || $target <= 0 || $target > 100 ) {
		return sandtons_tools_reply( false, 400, 'rate' );
	}
	$w    = sandtons_tools_watches();
	$mine = 0;
	foreach ( $w as $x ) {
		if ( $x['email'] === $email ) {
			$mine++;
		}
	}
	if ( $mine >= 3 || count( $w ) >= 5000 ) {
		return sandtons_tools_reply( false, 429, 'too_many' );
	}
	$w[] = array( 'email' => $email, 'first' => $first, 'cur' => $cur, 'target' => round( $target, 4 ), 'created' => time() );
	update_option( SANDTONS_TOOLS_WATCHES, $w, false );
	sandtons_tools_log( array( 'route' => 'rate-watch', 'email' => sandtons_tools_mask( $email ), 'cur' => $cur, 'target' => $target, 'result' => 'watch saved' ) );
	return sandtons_tools_reply( true );
}

/* ECB reference rates: units of each currency for 1 EUR */
function sandtons_tools_ecb_rates() {
	$r = wp_remote_get( 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml', array( 'timeout' => 15 ) );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) {
		return array();
	}
	$xml   = (string) wp_remote_retrieve_body( $r );
	$rates = array();
	if ( preg_match_all( "/currency=['\"]([A-Z]{3})['\"]\s+rate=['\"]([0-9.]+)['\"]/", $xml, $m, PREG_SET_ORDER ) ) {
		foreach ( $m as $x ) {
			$rates[ $x[1] ] = (float) $x[2];
		}
	}
	$rates['_date'] = preg_match( "/time=['\"]([0-9-]{10})['\"]/", $xml, $d ) ? $d[1] : gmdate( 'Y-m-d' );
	return $rates;
}

add_action( 'sandtons_tools_rate_watch_check', 'sandtons_tools_rate_watch_run' );

function sandtons_tools_rate_watch_run() {
	$w = sandtons_tools_watches();
	if ( ! $w || ! sandtons_tools_setting( 'rate_watch' ) ) {
		return;
	}
	$rates = sandtons_tools_ecb_rates();
	if ( count( $rates ) < 2 ) {
		sandtons_tools_log( array( 'route' => 'rate-watch', 'result' => 'ECB rates not available' ) );
		return;
	}
	$s    = sandtons_tools_settings();
	$keep = array();
	foreach ( $w as $x ) {
		if ( time() - (int) $x['created'] > 180 * DAY_IN_SECONDS ) {
			continue;   // expired
		}
		$per = isset( $rates[ $x['cur'] ] ) && $rates[ $x['cur'] ] > 0 ? 1 / $rates[ $x['cur'] ] : 0;   // euros for one unit of the currency
		if ( ! $per || $per < (float) $x['target'] ) {
			$keep[] = $x;
			continue;
		}
		$params = array( 'first_name' => $x['first'], 'currency' => $x['cur'], 'target' => number_format( (float) $x['target'], 3 ), 'rate_now' => number_format( $per, 4 ), 'rate_date' => $rates['_date'] );
		if ( 'live' !== $s['brevo_mode'] || ! $s['template_rate_alert'] ) {
			sandtons_tools_log( array( 'route' => 'rate-watch', 'email' => sandtons_tools_mask( $x['email'] ), 'result' => 'rate reached; alert not sent (test mode or no template)', 'rate' => $params['rate_now'] ) );
			$keep[] = $x;   // keep it until it can really be sent
			continue;
		}
		$m = sandtons_tools_brevo_send( (int) $s['template_rate_alert'], $x['email'], $x['first'], $params, array( 'tool:transfer', 'rate-watch' ) );
		if ( true === $m ) {
			sandtons_tools_log( array( 'route' => 'rate-watch', 'email' => sandtons_tools_mask( $x['email'] ), 'result' => 'alert sent', 'rate' => $params['rate_now'] ) );
		} else {
			$keep[] = $x;
			sandtons_tools_log( array( 'route' => 'rate-watch', 'email' => sandtons_tools_mask( $x['email'] ), 'result' => 'alert failed, kept', 'code' => $m['code'] ) );
		}
	}
	update_option( SANDTONS_TOOLS_WATCHES, $keep, false );
}
