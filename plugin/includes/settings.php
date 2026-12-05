<?php
/**
 * Settings > Sandtons Tools. One option, 'sandtons_tools_settings'. Secrets (Brevo key, GitHub token) are stored server-side only:
 * the form never prints them back, and a blank field keeps the saved value. The Brevo key in wp-config.php (SANDTONS_BREVO_API_KEY) wins over the field.
 */

defined( 'ABSPATH' ) || exit;

const SANDTONS_TOOLS_OPT = 'sandtons_tools_settings';
const SANDTONS_TOOLS_HUB_URL = 'https://sandtons.com/my-hub/';

function sandtons_tools_defaults() {
	return array(
		'hub_live'            => 0,
		'call_default'        => 'https://scheduler.zoom.us/sandtons/spain-made-simple/',
		'call_urls'           => '',
		'privacy'             => '/privacy-policy/',
		'brevo_mode'          => 'test',
		'brevo_key'           => '',
		'list_updates'        => '',
		'list_early_access'   => '',
		'tag_early_access'    => 'My Hub early access',
		'template_msp'        => '',
		'template_tool'       => '',
		'template_per_tool'   => '',
		'template_rate_alert' => '',
		'mortgage_email'      => 'mortgages@sandtons.com',
		'rate_watch'          => 1,
		'test_page_id'        => 0,
		'github_repo'         => 'sandtons/tools',
		'github_branch'       => 'main',
		'github_token'        => '',
	);
}

function sandtons_tools_settings() {
	$s = get_option( SANDTONS_TOOLS_OPT, array() );
	return wp_parse_args( is_array( $s ) ? $s : array(), sandtons_tools_defaults() );
}

function sandtons_tools_setting( $key ) {
	$s = sandtons_tools_settings();
	return isset( $s[ $key ] ) ? $s[ $key ] : null;
}

function sandtons_tools_brevo_key() {
	if ( defined( 'SANDTONS_BREVO_API_KEY' ) && SANDTONS_BREVO_API_KEY ) {
		return (string) SANDTONS_BREVO_API_KEY;
	}
	return (string) sandtons_tools_setting( 'brevo_key' );
}

/* "id = value" lines into an array, for the per-tool booking links and templates */
function sandtons_tools_parse_lines( $text ) {
	$out = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $text ) as $line ) {
		if ( false === strpos( $line, '=' ) ) {
			continue;
		}
		list( $k, $v ) = array_map( 'trim', explode( '=', $line, 2 ) );
		if ( '' !== $k && '' !== $v ) {
			$out[ sanitize_key( $k ) ] = $v;
		}
	}
	return $out;
}

add_action( 'admin_init', function () {
	register_setting( 'sandtons_tools', SANDTONS_TOOLS_OPT, array( 'type' => 'array', 'sanitize_callback' => 'sandtons_tools_sanitize' ) );
} );

function sandtons_tools_sanitize( $in ) {
	$old = sandtons_tools_settings();
	$in  = is_array( $in ) ? $in : array();
	$out = $old;
	$out['hub_live']     = empty( $in['hub_live'] ) ? 0 : 1;
	$out['rate_watch']   = empty( $in['rate_watch'] ) ? 0 : 1;
	$out['brevo_mode']   = ( isset( $in['brevo_mode'] ) && 'live' === $in['brevo_mode'] ) ? 'live' : 'test';
	foreach ( array( 'call_default', 'privacy' ) as $k ) {
		$out[ $k ] = isset( $in[ $k ] ) ? esc_url_raw( trim( $in[ $k ] ) ) : $old[ $k ];
	}
	foreach ( array( 'call_urls', 'template_per_tool' ) as $k ) {
		$out[ $k ] = isset( $in[ $k ] ) ? sanitize_textarea_field( $in[ $k ] ) : $old[ $k ];
	}
	foreach ( array( 'list_updates', 'list_early_access', 'template_msp', 'template_tool', 'template_rate_alert', 'test_page_id' ) as $k ) {
		$out[ $k ] = ( isset( $in[ $k ] ) && '' !== trim( (string) $in[ $k ] ) ) ? absint( $in[ $k ] ) : '';
	}
	$out['test_page_id']     = (int) $out['test_page_id'];
	$out['tag_early_access'] = isset( $in['tag_early_access'] ) ? sanitize_text_field( $in['tag_early_access'] ) : $old['tag_early_access'];
	$out['mortgage_email']   = ( isset( $in['mortgage_email'] ) && is_email( trim( $in['mortgage_email'] ) ) ) ? sanitize_email( $in['mortgage_email'] ) : $old['mortgage_email'];
	$out['github_repo']      = ( isset( $in['github_repo'] ) && preg_match( '#^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$#', trim( $in['github_repo'] ) ) ) ? trim( $in['github_repo'] ) : $old['github_repo'];
	$out['github_branch']    = ( isset( $in['github_branch'] ) && preg_match( '#^[A-Za-z0-9_./-]+$#', trim( $in['github_branch'] ) ) ) ? trim( $in['github_branch'] ) : $old['github_branch'];
	/* secrets: a blank field keeps the saved value; the word CLEAR removes it */
	foreach ( array( 'brevo_key', 'github_token' ) as $k ) {
		$v = isset( $in[ $k ] ) ? trim( (string) $in[ $k ] ) : '';
		if ( 'CLEAR' === $v ) {
			$out[ $k ] = '';
		} elseif ( '' !== $v ) {
			$out[ $k ] = sanitize_text_field( $v );
		}
	}
	return $out;
}

add_action( 'admin_menu', function () {
	add_options_page( 'Sandtons Tools', 'Sandtons Tools', 'manage_options', 'sandtons-tools', 'sandtons_tools_settings_page' );
} );

function sandtons_tools_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s  = sandtons_tools_settings();
	$n  = SANDTONS_TOOLS_OPT;
	$tx = function ( $k, $label, $help = '', $type = 'text' ) use ( $s, $n ) {
		printf( '<tr><th scope="row"><label for="st-%1$s">%2$s</label></th><td><input type="%5$s" class="regular-text" id="st-%1$s" name="%3$s[%1$s]" value="%4$s">%6$s</td></tr>',
			esc_attr( $k ), esc_html( $label ), esc_attr( $n ), esc_attr( (string) $s[ $k ] ), esc_attr( $type ), $help ? '<p class="description">' . wp_kses_post( $help ) . '</p>' : '' );
	};
	$secret = function ( $k, $label, $is_set, $help ) use ( $n ) {
		printf( '<tr><th scope="row"><label for="st-%1$s">%2$s</label></th><td><input type="password" autocomplete="new-password" class="regular-text" id="st-%1$s" name="%3$s[%1$s]" value=""><p class="description">%4$s %5$s</p></td></tr>',
			esc_attr( $k ), esc_html( $label ), esc_attr( $n ), $is_set ? '<b>Saved.</b> Leave blank to keep it, or type CLEAR to remove it.' : 'Not set.', wp_kses_post( $help ) );
	};
	?>
	<div class="wrap">
		<h1>Sandtons Tools <span style="font-size:13px;color:#666">version <?php echo esc_html( SANDTONS_TOOLS_VERSION ); ?></span></h1>
		<p>Place a tool with <code>&#91;sandtons_tool id="visa"&#93;</code>, <code>&#91;sandtons_tool id="visa" mode="card"&#93;</code> or <code>&#91;sandtons_tool id="visa" mode="button" label="Open the Visa Route Finder"&#93;</code>. Tool code and wording are changed in the repository, never here.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'sandtons_tools' ); ?>
			<h2>My Hub and links</h2>
			<table class="form-table" role="presentation">
				<tr><th scope="row">My Hub switch</th><td><label><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[hub_live]" value="1" <?php checked( $s['hub_live'] ); ?>> My Hub is live</label>
					<p class="description">Off: every tool says "Request early access to My Hub". On: the wording changes to the signed-in version. The link never changes.</p></td></tr>
				<tr><th scope="row">My Hub address</th><td><code><?php echo esc_html( SANDTONS_TOOLS_HUB_URL ); ?></code><p class="description">Every Hub link goes here, before and after launch. Never hub.sandtons.com.</p></td></tr>
				<?php
				$tx( 'call_default', 'Strategy call link', 'Default booking link for every tool.', 'url' );
				?>
				<tr><th scope="row"><label for="st-call_urls">Booking link per tool</label></th><td><textarea class="large-text code" rows="5" id="st-call_urls" name="<?php echo esc_attr( $n ); ?>[call_urls]"><?php echo esc_textarea( $s['call_urls'] ); ?></textarea>
					<p class="description">One per line, from Page Control: <code>visa = https://scheduler.zoom.us/...</code>. Tools without a line use the default.</p></td></tr>
				<?php $tx( 'privacy', 'Privacy Policy link', 'Shown under every email step.' ); ?>
			</table>
			<h2>Brevo</h2>
			<table class="form-table" role="presentation">
				<tr><th scope="row">Sending</th><td>
					<label><input type="radio" name="<?php echo esc_attr( $n ); ?>[brevo_mode]" value="test" <?php checked( 'test', $s['brevo_mode'] ); ?>> Test: nothing goes to Brevo; the last submissions are listed below (email addresses masked)</label><br>
					<label><input type="radio" name="<?php echo esc_attr( $n ); ?>[brevo_mode]" value="live" <?php checked( 'live', $s['brevo_mode'] ); ?>> Live: contacts, lists and result emails go to Brevo</label></td></tr>
				<?php
				if ( defined( 'SANDTONS_BREVO_API_KEY' ) && SANDTONS_BREVO_API_KEY ) {
					echo '<tr><th scope="row">Brevo API key</th><td>Read from wp-config.php (SANDTONS_BREVO_API_KEY). It is never printed or sent to the browser.</td></tr>';
				} else {
					$secret( 'brevo_key', 'Brevo API key', '' !== $s['brevo_key'], 'Stored on the server only, never printed or sent to the browser.' );
				}
				$tx( 'list_updates', 'List: Spain updates', 'Brevo list id for visitors who tick the updates box.' );
				$tx( 'list_early_access', 'List: My Hub early access', 'Brevo list id for "Join My Hub early access".' );
				$tx( 'tag_early_access', 'Tag: My Hub early access' );
				$tx( 'template_msp', 'Template: My Spain Plan result', 'Brevo template id.' );
				$tx( 'template_tool', 'Template: tool result (all tools)', 'One template serves every service tool (same params).' );
				?>
				<tr><th scope="row"><label for="st-template_per_tool">Template per tool (optional)</label></th><td><textarea class="large-text code" rows="3" id="st-template_per_tool" name="<?php echo esc_attr( $n ); ?>[template_per_tool]"><?php echo esc_textarea( $s['template_per_tool'] ); ?></textarea>
					<p class="description">Only where a tool has its own template: <code>beckham = 215</code>.</p></td></tr>
				<?php $tx( 'template_rate_alert', 'Template: rate watch alert' ); ?>
			</table>
			<h2>Mortgage and rate watch</h2>
			<table class="form-table" role="presentation">
				<?php $tx( 'mortgage_email', 'Mortgage application address', 'Where mortgage form requests go.', 'email' ); ?>
				<tr><th scope="row">Rate watch</th><td><label><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[rate_watch]" value="1" <?php checked( $s['rate_watch'] ); ?>> Money Transfer rate alerts on</label>
					<p class="description">Checks the European Central Bank reference rate each working day and emails each watcher once when their rate is reached.</p></td></tr>
			</table>
			<h2>Test page and releases</h2>
			<table class="form-table" role="presentation">
				<?php
				$tx( 'test_page_id', 'Hidden test page id', 'This page runs the latest code from the repository branch below; every other page runs the installed release.' );
				$tx( 'github_repo', 'Repository', 'owner/name' );
				$tx( 'github_branch', 'Branch for the test page' );
				$secret( 'github_token', 'GitHub token (read only)', '' !== $s['github_token'], 'Read access to the repository contents and releases. Stored on the server only.' );
				?>
			</table>
			<?php submit_button(); ?>
		</form>
		<?php
		do_action( 'sandtons_tools_settings_after' );
		?>
	</div>
	<?php
}
