<?php
/**
 * Brevo, server side only. The key comes from wp-config.php (SANDTONS_BREVO_API_KEY) or the settings, and never reaches the browser.
 */

defined( 'ABSPATH' ) || exit;

function sandtons_tools_brevo( $method, $path, $body = null ) {
	$key = sandtons_tools_brevo_key();
	if ( '' === $key ) {
		return array( 'code' => 0, 'body' => array( 'message' => 'no Brevo key' ) );
	}
	$args = array(
		'method'  => $method,
		'timeout' => 15,
		'headers' => array( 'api-key' => $key, 'accept' => 'application/json', 'content-type' => 'application/json' ),
	);
	if ( null !== $body ) {
		$args['body'] = wp_json_encode( $body );
	}
	$r = wp_remote_request( 'https://api.brevo.com/v3' . $path, $args );
	if ( is_wp_error( $r ) ) {
		return array( 'code' => 0, 'body' => array( 'message' => $r->get_error_message() ) );
	}
	$b = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	return array( 'code' => (int) wp_remote_retrieve_response_code( $r ), 'body' => is_array( $b ) ? $b : array() );
}

/* create or update the contact; first name only (other answers travel in the email params, not as contact attributes) */
function sandtons_tools_brevo_contact( $email, $first, $list_ids ) {
	$body = array( 'email' => $email, 'updateEnabled' => true, 'attributes' => array( 'FIRSTNAME' => $first ) );
	$list_ids = array_values( array_filter( array_map( 'intval', (array) $list_ids ) ) );
	if ( $list_ids ) {
		$body['listIds'] = $list_ids;
	}
	$r = sandtons_tools_brevo( 'POST', '/contacts', $body );
	return in_array( $r['code'], array( 200, 201, 204 ), true ) ? true : $r;
}

function sandtons_tools_brevo_send( $template_id, $email, $first, $params, $tags = array() ) {
	$body = array(
		'templateId' => (int) $template_id,
		'to'         => array( array( 'email' => $email, 'name' => $first ? $first : $email ) ),
		'params'     => (object) $params,
	);
	if ( $tags ) {
		$body['tags'] = array_values( $tags );
	}
	$r = sandtons_tools_brevo( 'POST', '/smtp/email', $body );
	return in_array( $r['code'], array( 200, 201, 202 ), true ) ? true : $r;
}

/* test mode and errors: the last 30 events, email addresses masked */
function sandtons_tools_log( $event ) {
	$log = get_option( 'sandtons_tools_log', array() );
	$log = is_array( $log ) ? $log : array();
	array_unshift( $log, array_merge( array( 'time' => gmdate( 'Y-m-d H:i:s' ) . ' UTC' ), $event ) );
	update_option( 'sandtons_tools_log', array_slice( $log, 0, 30 ), false );
}

function sandtons_tools_mask( $email ) {
	$p = explode( '@', (string) $email );
	if ( 2 !== count( $p ) ) {
		return '?';
	}
	return substr( $p[0], 0, 1 ) . str_repeat( '*', max( 1, strlen( $p[0] ) - 1 ) ) . '@' . $p[1];
}
