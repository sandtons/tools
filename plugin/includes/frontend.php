<?php
/**
 * The shortcode and the page assets.
 * [sandtons_tool id="visa"]                                   inline (default): the tool in the page, at its anchor, so service page + #visa-check lands on it
 * [sandtons_tool id="visa" mode="card"]                       the compact tool card
 * [sandtons_tool id="visa" mode="button" label="Open the ..."] a button that opens the tool as a pop-up (full screen on a phone)
 * [sandtons_tool id="fms" entry="l1" entry_key="coastal"]     Find My Spain: the page it sits on sets the opening
 * [sandtons_tool_cards]                                        the Tools page: every service tool's card
 * Only the shared engine and the tools used on the page are loaded; a page without a tool loads nothing.
 */

defined( 'ABSPATH' ) || exit;

$GLOBALS['sandtons_tools_used']   = array();
$GLOBALS['sandtons_tools_inline'] = array();

add_action( 'init', function () {
	add_shortcode( 'sandtons_tool', 'sandtons_tools_shortcode' );
	add_shortcode( 'sandtons_tool_cards', 'sandtons_tools_cards_shortcode' );
} );

function sandtons_tools_use( $id ) {
	$GLOBALS['sandtons_tools_used'][ $id ] = true;
}

function sandtons_tools_shortcode( $atts ) {
	$a   = shortcode_atts( array( 'id' => '', 'mode' => 'inline', 'label' => '', 'entry' => '', 'entry_key' => '' ), $atts, 'sandtons_tool' );
	$reg = sandtons_tools_registry();
	$id  = sanitize_key( $a['id'] );
	if ( ! isset( $reg[ $id ] ) ) {
		return current_user_can( 'edit_posts' ) ? '<!-- sandtons_tool: unknown id ' . esc_html( $id ) . ' -->' : '';
	}
	$t    = $reg[ $id ];
	$mode = in_array( $a['mode'], array( 'inline', 'card', 'button' ), true ) ? $a['mode'] : 'inline';
	sandtons_tools_use( $id );

	if ( 'button' === $mode ) {
		$label = '' !== $a['label'] ? $a['label'] : ( 'msp' === $id ? 'Build My Spain Plan' : 'Open the ' . $t['name'] );
		if ( 'msp' === $id ) {
			return '<button type="button" class="btn msp-open sk-tool-btn">' . esc_html( $label ) . '</button>';
		}
		return '<button type="button" class="st-btn sk-tool-btn" data-tool="' . esc_attr( $id ) . '" data-mode="popup">' . esc_html( $label ) . '</button>';
	}
	if ( 'card' === $mode ) {
		return '<div class="sk-tool-card" data-sandtons-card="' . esc_attr( $id ) . '"></div>';
	}
	/* inline: one slot per tool per page (the slot is an id) */
	if ( ! empty( $GLOBALS['sandtons_tools_inline'][ $id ] ) ) {
		return current_user_can( 'edit_posts' ) ? '<!-- sandtons_tool: ' . esc_html( $id ) . ' is already placed inline on this page -->' : '';
	}
	$GLOBALS['sandtons_tools_inline'][ $id ] = true;
	if ( 'msp' === $id ) {
		return '<div class="msp-scope msp-inline" id="my-spain-plan-tool"></div>';
	}
	$extra = '';
	if ( 'fms' === $id ) {
		if ( '' !== $a['entry'] ) {
			$extra .= ' data-entry="' . esc_attr( sanitize_key( $a['entry'] ) ) . '"';
		}
		if ( '' !== $a['entry_key'] ) {
			$extra .= ' data-entry-key="' . esc_attr( sanitize_title( $a['entry_key'] ) ) . '"';
		}
	}
	return '<div id="' . esc_attr( $t['anchor'] ) . '"' . $extra . '></div>';
}

function sandtons_tools_cards_shortcode() {
	foreach ( array_keys( sandtons_tools_registry() ) as $id ) {
		if ( ! in_array( $id, array( 'fms', 'msp' ), true ) ) {
			sandtons_tools_use( $id );
		}
	}
	return '<div class="sk-tool-cards" data-st-cards></div>';
}

/* ---------- which tools a page uses, known before the page prints (so the stylesheet goes in the head) ---------- */

function sandtons_tools_ids_in( $text ) {
	$ids = array();
	if ( ! is_string( $text ) || false === strpos( $text, 'sandtons_tool' ) ) {
		return $ids;
	}
	if ( preg_match_all( '/sandtons_tool\s+id=\\\\?["\']?([a-z]+)/', $text, $m ) ) {
		$ids = $m[1];
	}
	if ( false !== strpos( $text, 'sandtons_tool_cards' ) ) {
		$ids[] = '__cards';
	}
	return $ids;
}

function sandtons_tools_is_test_page() {
	$tp = (int) sandtons_tools_setting( 'test_page_id' );
	return $tp && is_page( $tp );
}

add_action( 'wp', function () {
	if ( is_admin() || ! is_singular() ) {
		return;
	}
	$post = get_queried_object();
	if ( ! $post instanceof WP_Post ) {
		return;
	}
	$ids = array_merge( sandtons_tools_ids_in( $post->post_content ), sandtons_tools_ids_in( (string) get_post_meta( $post->ID, '_elementor_data', true ) ) );
	if ( $ids ) {
		$GLOBALS['sandtons_tools_head'] = true;
	}
} );

/* asset base: the installed release, or on the hidden test page the latest build of the branch (when one has been pulled) */
function sandtons_tools_asset_base() {
	if ( sandtons_tools_is_test_page() ) {
		$p = sandtons_tools_preview_location();
		if ( $p ) {
			return $p['url'];
		}
	}
	return SANDTONS_TOOLS_URL . 'assets/';
}

function sandtons_tools_asset_dir() {
	if ( sandtons_tools_is_test_page() ) {
		$p = sandtons_tools_preview_location();
		if ( $p ) {
			return $p['dir'];
		}
	}
	return SANDTONS_TOOLS_DIR . 'assets/';
}

function sandtons_tools_asset_ver() {
	if ( sandtons_tools_is_test_page() ) {
		$p = sandtons_tools_preview_location();
		if ( $p ) {
			return $p['sha'];
		}
	}
	return SANDTONS_TOOLS_VERSION;
}

add_action( 'wp_enqueue_scripts', function () {
	if ( empty( $GLOBALS['sandtons_tools_head'] ) ) {
		return;
	}
	sandtons_tools_enqueue_styles();
}, 20 );

function sandtons_tools_enqueue_styles() {
	if ( wp_style_is( 'sandtons-tools', 'enqueued' ) ) {
		return;
	}
	wp_enqueue_style( 'sandtons-tools-font', 'https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=swap', array(), null );
	wp_enqueue_style( 'sandtons-tools', sandtons_tools_asset_base() . 'core/sandtons-tools.css', array( 'sandtons-tools-font' ), sandtons_tools_asset_ver() );
}

/* after the content has run (so every shortcode on the page is known): settings object, the engine and only the tools used */
add_action( 'wp_footer', function () {
	$used = array_keys( $GLOBALS['sandtons_tools_used'] );
	if ( ! $used ) {
		return;
	}
	sandtons_tools_enqueue_styles();   // a tool placed outside the page content (a widget or template) still gets its stylesheet, late
	$reg  = sandtons_tools_registry();
	$base = sandtons_tools_asset_base();
	$dir  = sandtons_tools_asset_dir();
	$ver  = sandtons_tools_asset_ver();
	$s    = sandtons_tools_settings();
	$calls = sandtons_tools_parse_lines( $s['call_urls'] );

	$cfg = array(
		'img'     => $base . 'img/',
		'rest'    => rest_url( 'msp/v1/' ),
		'privacy' => $s['privacy'],
		'planUrl' => home_url( '/my-spain-plan/' ),
		'mock'    => false,
		'tools'   => array(),
	);
	/* data: every tool used, plus the tools whose data they read (needs), even when those tools are not on the page */
	$data_ids = $used;
	foreach ( $used as $id ) {
		if ( ! empty( $reg[ $id ]['needs'] ) ) {
			$data_ids = array_merge( $data_ids, $reg[ $id ]['needs'] );
		}
	}
	foreach ( array_unique( $data_ids ) as $id ) {
		if ( ! empty( $reg[ $id ]['data'] ) && is_readable( $dir . 'data/' . $reg[ $id ]['data'] ) ) {
			$d = json_decode( (string) file_get_contents( $dir . 'data/' . $reg[ $id ]['data'] ), true );
			if ( is_array( $d ) ) {
				$cfg['tools'][ $id ] = array( 'data' => $d );
			}
		}
	}
	foreach ( $used as $id ) {
		if ( 'msp' === $id ) {
			continue;
		}
		$c    = isset( $cfg['tools'][ $id ] ) ? $cfg['tools'][ $id ] : array();
		$call = isset( $calls[ $id ] ) ? $calls[ $id ] : $s['call_default'];
		if ( $call ) {
			$c['callUrls'] = array( 'us' => $call, 'uk' => $call, 'eu' => $call, 'global' => $call );
		}
		if ( 'mortgage' === $id && $s['mortgage_email'] ) {
			$c['mortgage'] = array( 'applyUrl' => 'mailto:' . $s['mortgage_email'] . '?subject=' . rawurlencode( 'Mortgage application form' ) );
		}
		$cfg['tools'][ $id ] = $c;
	}
	$msp = array(
		'rest'    => rest_url( 'msp/v1/' ),
		'img'     => $base . 'img/',
		'page'    => home_url( '/my-spain-plan/' ),
		'callUrl' => isset( $calls['msp'] ) ? $calls['msp'] : $s['call_default'],
		'privacy' => $s['privacy'],
	);
	$globals = 'window.SANDTONS_HUB_LIVE=' . ( $s['hub_live'] ? 'true' : 'false' ) . ';window.SANDTONS_HUB_URL=' . wp_json_encode( SANDTONS_TOOLS_HUB_URL ) . ';'
		. 'window.SANDTONS_TOOLS_CONFIG=' . wp_json_encode( $cfg ) . ';window.MSP_CONFIG=' . wp_json_encode( $msp ) . ';'
		/* a card placed on its own fills itself once its tool is ready */
		. "window.addEventListener('sandtons:tool',function(e){var t=window.SandtonsTools&&window.SandtonsTools.tools[e.detail];if(!t||!t.card)return;var els=document.querySelectorAll('[data-sandtons-card=\"'+e.detail+'\"]');for(var i=0;i<els.length;i++){els[i].innerHTML=t.card();}});";

	wp_enqueue_script( 'sandtons-tools-globals', $base . 'core/globals.js', array(), $ver, true );
	wp_add_inline_script( 'sandtons-tools-globals', $globals, 'after' );
	wp_enqueue_script( 'sandtons-tools-core', $base . 'core/sandtons-tools.js', array( 'sandtons-tools-globals' ), $ver, true );
	$prev = 'sandtons-tools-core';
	foreach ( sandtons_tools_load_order() as $id ) {
		if ( in_array( $id, $used, true ) ) {
			wp_enqueue_script( 'sandtons-tool-' . $id, $base . 'tools/' . $id . '.js', array( $prev ), $ver, true );
			$prev = 'sandtons-tool-' . $id;   // keep the Showroom order
		}
	}
}, 5 );
