<?php
/**
 * Test page and releases (Brian, 4 Dec 2026: no staging site; one hidden test page on the live site; a release goes live when he approves it; rollback = reinstall the previous version).
 * - Test page: every 10 minutes the site reads the latest commit of the branch; when it changed, it downloads it and keeps ONLY the tool files
 *   (core/, tools/, data/, img/; .js .css .json and images) in uploads/sandtons-tools/preview/<commit>/. Only the test page uses them. No PHP is ever taken from there.
 * - Releases: Settings > Sandtons Tools lists the GitHub releases. "Install" downloads that release's plugin zip and installs it over this plugin;
 *   installing an older release is the rollback. Each downloaded zip is kept in uploads/sandtons-tools/releases/ so a rollback works without GitHub too.
 * The GitHub token is read only and stays on the server.
 */

defined( 'ABSPATH' ) || exit;

function sandtons_tools_upload_root() {
	$u = wp_upload_dir( null, false );
	return array( 'dir' => trailingslashit( $u['basedir'] ) . 'sandtons-tools/', 'url' => trailingslashit( $u['baseurl'] ) . 'sandtons-tools/' );
}

function sandtons_tools_preview_location() {
	static $loc = null;
	if ( null !== $loc ) {
		return $loc;
	}
	$p   = get_option( 'sandtons_tools_preview', array() );
	$loc = false;
	if ( is_array( $p ) && ! empty( $p['sha'] ) ) {
		$r   = sandtons_tools_upload_root();
		$dir = $r['dir'] . 'preview/' . $p['sha'] . '/';
		if ( is_dir( $dir . 'core' ) ) {
			$loc = array( 'sha' => $p['sha'], 'dir' => $dir, 'url' => $r['url'] . 'preview/' . $p['sha'] . '/', 'time' => isset( $p['time'] ) ? $p['time'] : 0 );
		}
	}
	return $loc;
}

function sandtons_tools_github( $path, $accept = 'application/vnd.github+json', $redirect = 5 ) {
	$s = sandtons_tools_settings();
	if ( '' === $s['github_token'] ) {
		return new WP_Error( 'no_token', 'No GitHub token saved.' );
	}
	return wp_remote_get( 'https://api.github.com' . $path, array(
		'timeout'     => 60,
		'redirection' => $redirect,
		'headers'     => array( 'Authorization' => 'Bearer ' . $s['github_token'], 'Accept' => $accept, 'User-Agent' => 'sandtons-tools-plugin', 'X-GitHub-Api-Version' => '2022-11-28' ),
	) );
}

/* GitHub answers a download with a short-lived signed address; fetch that one without the token */
function sandtons_tools_github_download( $path, $accept, $to_file ) {
	$r = sandtons_tools_github( $path, $accept, 0 );
	if ( is_wp_error( $r ) ) {
		return $r;
	}
	$code = (int) wp_remote_retrieve_response_code( $r );
	if ( in_array( $code, array( 301, 302, 303, 307, 308 ), true ) ) {
		$loc = wp_remote_retrieve_header( $r, 'location' );
		$r   = wp_remote_get( $loc, array( 'timeout' => 120, 'stream' => true, 'filename' => $to_file ) );
		if ( is_wp_error( $r ) ) {
			return $r;
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
	} elseif ( 200 === $code ) {
		file_put_contents( $to_file, wp_remote_retrieve_body( $r ) );
	}
	if ( 200 !== $code || ! file_exists( $to_file ) || filesize( $to_file ) < 100 ) {
		return new WP_Error( 'download', 'Download failed (HTTP ' . $code . ').' );
	}
	return true;
}

function sandtons_tools_fs() {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	if ( ! WP_Filesystem() ) {
		return false;
	}
	global $wp_filesystem;
	return $wp_filesystem;
}

function sandtons_tools_rrmdir( $dir ) {
	$fs = sandtons_tools_fs();
	if ( $fs && is_dir( $dir ) ) {
		$fs->delete( $dir, true );
	}
}

/* copy only tool files: the four folders and safe file types */
function sandtons_tools_copy_assets( $from, $to ) {
	$ok   = array( 'js', 'css', 'json', 'jpg', 'jpeg', 'png', 'webp', 'svg', 'gif' );
	$n    = 0;
	foreach ( array( 'core', 'tools', 'data', 'img' ) as $folder ) {
		if ( ! is_dir( $from . $folder ) ) {
			continue;
		}
		$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $from . $folder, FilesystemIterator::SKIP_DOTS ) );
		foreach ( $it as $f ) {
			$ext = strtolower( pathinfo( $f->getFilename(), PATHINFO_EXTENSION ) );
			if ( ! in_array( $ext, $ok, true ) ) {
				continue;
			}
			$rel  = ltrim( str_replace( '\\', '/', substr( $f->getPathname(), strlen( $from ) ) ), '/' );
			$dest = $to . $rel;
			wp_mkdir_p( dirname( $dest ) );
			if ( 'css' === $ext && 0 === strpos( $rel, 'core/' ) ) {
				/* the stylesheet's url(img/...) is right in the Showroom; from core/ it must go one folder up (same as the plugin build) */
				$css = preg_replace( '#url\((["\']?)img/#', 'url($1../img/', (string) file_get_contents( $f->getPathname() ) );
				if ( false !== file_put_contents( $dest, $css ) ) {
					$n++;
				}
				continue;
			}
			if ( copy( $f->getPathname(), $dest ) ) {
				$n++;
			}
		}
	}
	return $n;
}

add_action( 'sandtons_tools_preview_pull', 'sandtons_tools_preview_pull' );

function sandtons_tools_preview_pull( $force = false ) {
	$s = sandtons_tools_settings();
	if ( ! $s['test_page_id'] || '' === $s['github_token'] ) {
		return 'Set the test page and the GitHub token first.';
	}
	$r = sandtons_tools_github( '/repos/' . $s['github_repo'] . '/commits/' . rawurlencode( $s['github_branch'] ) );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) {
		$msg = is_wp_error( $r ) ? $r->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code( $r );
		sandtons_tools_log( array( 'route' => 'preview', 'result' => 'GitHub check failed: ' . $msg ) );
		return 'GitHub check failed: ' . $msg;
	}
	$j   = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	$sha = isset( $j['sha'] ) ? substr( preg_replace( '/[^a-f0-9]/', '', $j['sha'] ), 0, 12 ) : '';
	$cur = sandtons_tools_preview_location();
	if ( ! $sha ) {
		return 'No commit found.';
	}
	if ( ! $force && $cur && $cur['sha'] === $sha ) {
		return 'Already on ' . $sha . '.';
	}
	$root = sandtons_tools_upload_root();
	wp_mkdir_p( $root['dir'] . 'tmp/' );
	$zip = $root['dir'] . 'tmp/' . $sha . '.zip';
	$dl  = sandtons_tools_github_download( '/repos/' . $s['github_repo'] . '/zipball/' . $sha, 'application/vnd.github+json', $zip );
	if ( is_wp_error( $dl ) ) {
		sandtons_tools_log( array( 'route' => 'preview', 'result' => $dl->get_error_message() ) );
		return $dl->get_error_message();
	}
	$fs = sandtons_tools_fs();
	$x  = $root['dir'] . 'tmp/x-' . $sha . '/';
	$u  = $fs ? unzip_file( $zip, $x ) : new WP_Error( 'fs', 'No file system access.' );
	@unlink( $zip );
	if ( is_wp_error( $u ) ) {
		sandtons_tools_rrmdir( $x );
		return 'Unzip failed: ' . $u->get_error_message();
	}
	$top = glob( $x . '*', GLOB_ONLYDIR );   // GitHub puts everything in one folder
	$src = $top ? trailingslashit( $top[0] ) : $x;
	$dst = $root['dir'] . 'preview/' . $sha . '/';
	$n   = sandtons_tools_copy_assets( $src, $dst );
	sandtons_tools_rrmdir( $x );
	if ( $n < 5 || ! file_exists( $dst . 'core/sandtons-tools.js' ) ) {
		sandtons_tools_rrmdir( $dst );
		return 'The branch has no tool files (core/sandtons-tools.js missing).';
	}
	update_option( 'sandtons_tools_preview', array( 'sha' => $sha, 'time' => time() ), false );
	foreach ( (array) glob( $root['dir'] . 'preview/*', GLOB_ONLYDIR ) as $old ) {   // keep only the current build
		if ( basename( $old ) !== $sha ) {
			sandtons_tools_rrmdir( trailingslashit( $old ) );
		}
	}
	do_action( 'breeze_clear_all_cache' );   // the test page must show the new build at once
	sandtons_tools_log( array( 'route' => 'preview', 'result' => 'test page now on ' . $sha . ' (' . $n . ' files)' ) );
	return 'Test page now on ' . $sha . ' (' . $n . ' files).';
}

function sandtons_tools_releases() {
	$s = sandtons_tools_settings();
	$c = get_transient( 'sandtons_tools_releases' );
	if ( is_array( $c ) ) {
		return $c;
	}
	$r = sandtons_tools_github( '/repos/' . $s['github_repo'] . '/releases?per_page=20' );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) {
		return is_wp_error( $r ) ? $r : new WP_Error( 'gh', 'GitHub answered HTTP ' . wp_remote_retrieve_response_code( $r ) );
	}
	$out = array();
	foreach ( (array) json_decode( (string) wp_remote_retrieve_body( $r ), true ) as $rel ) {
		if ( ! empty( $rel['draft'] ) ) {
			continue;
		}
		foreach ( (array) $rel['assets'] as $a ) {
			if ( preg_match( '/^sandtons-tools[-\w.]*\.zip$/', $a['name'] ) ) {
				$out[] = array( 'tag' => $rel['tag_name'], 'name' => $rel['name'], 'date' => substr( $rel['published_at'], 0, 10 ), 'asset' => (int) $a['id'], 'file' => $a['name'], 'notes' => wp_trim_words( (string) $rel['body'], 30 ) );
				break;
			}
		}
	}
	set_transient( 'sandtons_tools_releases', $out, 5 * MINUTE_IN_SECONDS );
	return $out;
}

function sandtons_tools_install_zip( $file ) {
	require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
	/* WordPress deletes the package after unpacking it: install from a copy, so the kept zip stays for a later rollback */
	$tmp = wp_tempnam( 'sandtons-tools.zip' );
	if ( ! $tmp || ! copy( $file, $tmp ) ) {
		return new WP_Error( 'install', 'Could not copy the release file.' );
	}
	$skin     = new WP_Ajax_Upgrader_Skin();
	$upgrader = new Plugin_Upgrader( $skin );
	$ok       = $upgrader->install( $tmp, array( 'overwrite_package' => true ) );
	@unlink( $tmp );
	$plugin   = plugin_basename( SANDTONS_TOOLS_FILE );
	if ( ! is_plugin_active( $plugin ) ) {
		activate_plugin( $plugin );
	}
	if ( is_wp_error( $ok ) || ! $ok ) {
		$err = is_wp_error( $ok ) ? $ok->get_error_message() : implode( ' ', $skin->get_error_messages() );
		return new WP_Error( 'install', 'Install failed: ' . $err );
	}
	do_action( 'breeze_clear_all_cache' );
	return true;
}

add_action( 'admin_post_sandtons_tools_action', function () {
	if ( ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'sandtons_tools_action' ) ) {
		wp_die( 'Not allowed.' );
	}
	$do  = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
	$msg = '';
	if ( 'pull' === $do ) {
		$msg = sandtons_tools_preview_pull( true );
	} elseif ( 'install' === $do ) {
		$tag   = isset( $_POST['tag'] ) ? preg_replace( '/[^A-Za-z0-9._-]/', '', wp_unslash( $_POST['tag'] ) ) : '';
		$asset = isset( $_POST['asset'] ) ? absint( $_POST['asset'] ) : 0;
		$root  = sandtons_tools_upload_root();
		wp_mkdir_p( $root['dir'] . 'releases/' );
		$file = $root['dir'] . 'releases/sandtons-tools-' . $tag . '.zip';
		if ( ! file_exists( $file ) ) {
			$s  = sandtons_tools_settings();
			$dl = $asset ? sandtons_tools_github_download( '/repos/' . $s['github_repo'] . '/releases/assets/' . $asset, 'application/octet-stream', $file ) : new WP_Error( 'asset', 'No release file.' );
			if ( is_wp_error( $dl ) ) {
				@unlink( $file );
				$msg = $dl->get_error_message();
			}
		}
		if ( '' === $msg ) {
			$r   = sandtons_tools_install_zip( $file );
			$msg = is_wp_error( $r ) ? $r->get_error_message() : 'Release ' . $tag . ' installed.';
			sandtons_tools_log( array( 'route' => 'release', 'result' => $msg ) );
		}
	} elseif ( 'refresh' === $do ) {
		delete_transient( 'sandtons_tools_releases' );
		$msg = 'Release list refreshed.';
	}
	wp_safe_redirect( add_query_arg( array( 'page' => 'sandtons-tools', 'st_msg' => rawurlencode( $msg ) ), admin_url( 'options-general.php' ) ) );
	exit;
} );

/* the panel under the settings form */
add_action( 'sandtons_tools_settings_after', function () {
	$s    = sandtons_tools_settings();
	$p    = sandtons_tools_preview_location();
	$form = function ( $do, $label, $hidden = array(), $primary = false ) {
		echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline-block;margin:0 6px 6px 0">';
		wp_nonce_field( 'sandtons_tools_action' );
		echo '<input type="hidden" name="action" value="sandtons_tools_action"><input type="hidden" name="do" value="' . esc_attr( $do ) . '">';
		foreach ( $hidden as $k => $v ) {
			echo '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( $v ) . '">';
		}
		submit_button( $label, $primary ? 'primary' : 'secondary', 'submit', false );
		echo '</form>';
	};
	if ( ! empty( $_GET['st_msg'] ) ) {
		echo '<div class="notice notice-info"><p>' . esc_html( sanitize_text_field( wp_unslash( $_GET['st_msg'] ) ) ) . '</p></div>';
	}
	echo '<h2>Test page</h2><p>';
	if ( $s['test_page_id'] ) {
		echo 'Test page: <a href="' . esc_url( get_permalink( (int) $s['test_page_id'] ) ) . '" target="_blank" rel="noopener">' . esc_html( get_the_title( (int) $s['test_page_id'] ) ) . '</a>. ';
	}
	echo $p ? 'Runs commit <code>' . esc_html( $p['sha'] ) . '</code> of <code>' . esc_html( $s['github_branch'] ) . '</code>, pulled ' . esc_html( human_time_diff( (int) $p['time'] ) ) . ' ago.' : 'No build pulled yet: the test page runs the installed release.';
	echo '</p>';
	$form( 'pull', 'Pull the latest build now' );

	echo '<h2>Releases</h2><p>Installed: <b>' . esc_html( SANDTONS_TOOLS_VERSION ) . '</b>. Installing an older release is the rollback.</p>';
	$rel = '' !== $s['github_token'] ? sandtons_tools_releases() : new WP_Error( 'no_token', 'Save the GitHub token to see the releases.' );
	if ( is_wp_error( $rel ) ) {
		echo '<p>' . esc_html( $rel->get_error_message() ) . '</p>';
	} elseif ( ! $rel ) {
		echo '<p>No releases yet.</p>';
	} else {
		echo '<table class="widefat striped" style="max-width:900px"><thead><tr><th>Release</th><th>Date</th><th>Notes</th><th></th></tr></thead><tbody>';
		foreach ( $rel as $x ) {
			$is = ltrim( $x['tag'], 'v' ) === SANDTONS_TOOLS_VERSION;
			echo '<tr><td><b>' . esc_html( $x['tag'] ) . '</b>' . ( $is ? ' (installed)' : '' ) . '</td><td>' . esc_html( $x['date'] ) . '</td><td>' . esc_html( $x['notes'] ) . '</td><td>';
			if ( ! $is ) {
				$form( 'install', 'Install ' . $x['tag'], array( 'tag' => $x['tag'], 'asset' => $x['asset'] ), true );
			}
			echo '</td></tr>';
		}
		echo '</tbody></table>';
	}
	$form( 'refresh', 'Refresh the list' );

	$log = get_option( 'sandtons_tools_log', array() );
	echo '<h2>Last events</h2>';
	if ( ! $log ) {
		echo '<p>None yet.</p>';
	} else {
		echo '<table class="widefat striped" style="max-width:1100px"><tbody>';
		foreach ( (array) $log as $e ) {
			echo '<tr><td style="white-space:nowrap">' . esc_html( $e['time'] ) . '</td><td><code>' . esc_html( wp_json_encode( array_diff_key( $e, array( 'time' => 1 ) ) ) ) . '</code></td></tr>';
		}
		echo '</tbody></table>';
	}
} );
