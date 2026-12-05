<?php
/**
 * Plugin Name: Sandtons Tools
 * Description: The 17 Sandtons tools (15 service tools, Find My Spain and My Spain Plan), placed with [sandtons_tool id="..."]. The tool code comes from the sandtons/tools repository; nothing is edited in WordPress.
 * Version: 0.1.1
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Jay Painter
 * Text Domain: sandtons-tools
 */

defined( 'ABSPATH' ) || exit;

define( 'SANDTONS_TOOLS_VERSION', '0.1.1' );
define( 'SANDTONS_TOOLS_FILE', __FILE__ );
define( 'SANDTONS_TOOLS_DIR', plugin_dir_path( __FILE__ ) );
define( 'SANDTONS_TOOLS_URL', plugin_dir_url( __FILE__ ) );

require_once SANDTONS_TOOLS_DIR . 'includes/registry.php';
require_once SANDTONS_TOOLS_DIR . 'includes/settings.php';
require_once SANDTONS_TOOLS_DIR . 'includes/frontend.php';
require_once SANDTONS_TOOLS_DIR . 'includes/brevo.php';
require_once SANDTONS_TOOLS_DIR . 'includes/rest.php';
require_once SANDTONS_TOOLS_DIR . 'includes/rate-watch.php';
require_once SANDTONS_TOOLS_DIR . 'includes/updates.php';

register_activation_hook( __FILE__, 'sandtons_tools_activate' );
register_deactivation_hook( __FILE__, 'sandtons_tools_deactivate' );

function sandtons_tools_activate() {
	sandtons_tools_schedule_events();
}

function sandtons_tools_deactivate() {
	wp_clear_scheduled_hook( 'sandtons_tools_rate_watch_check' );
	wp_clear_scheduled_hook( 'sandtons_tools_preview_pull' );
}

/* every 10 minutes for the test page's preview build */
add_filter( 'cron_schedules', function ( $s ) {
	$s['sandtons_ten_minutes'] = array( 'interval' => 600, 'display' => 'Every 10 minutes (Sandtons Tools)' );
	return $s;
} );

function sandtons_tools_schedule_events() {
	if ( ! wp_next_scheduled( 'sandtons_tools_rate_watch_check' ) ) {
		wp_schedule_event( time() + 300, 'twicedaily', 'sandtons_tools_rate_watch_check' );
	}
	if ( ! wp_next_scheduled( 'sandtons_tools_preview_pull' ) ) {
		wp_schedule_event( time() + 60, 'sandtons_ten_minutes', 'sandtons_tools_preview_pull' );
	}
}
add_action( 'init', 'sandtons_tools_schedule_events' );
