<?php
/**
 * The private view: the whole store as it will look when it is live, at its real addresses, for one browser that has the key.
 * Visitors keep the old store. Nothing is published, no setting of the store is changed. It lets the work and the tests go on
 * without a staging copy and without waiting for anybody.
 *   https://store.com/?st_view=KEY    opens it, ?st_view=off closes it
 */
defined( 'ABSPATH' ) || exit;

const ST_VIEW_COOKIE = 'wp-postpass_stview'; // page caches and Cloudflare let a visitor with a cookie of this name through to WordPress

function st_view_key( $new = false ) {
	$key = (string) get_option( 'st_view_key', '' );
	if ( ! $key || $new ) {
		$key = wp_generate_password( 28, false );
		update_option( 'st_view_key', $key, false );
	}
	return $key;
}
function st_view_link() { return add_query_arg( 'st_view', st_view_key(), home_url( '/' ) ); }

/** The options that the design brings to Flatsome, with the owner's accent color. */
function st_design_options() {
	$o = 'flatsome' === get_template() ? st_flatsome_options( 'store-design-footer' ) : array();
	if ( $o && '' !== st_set( 'accent' ) ) {
		foreach ( array( 'color_primary', 'color_secondary', 'color_checkout' ) as $k ) { $o[ $k ] = st_set( 'accent' ); }
	}
	return $o;
}
/** Every place for a main menu gets the menu of the design. */
function st_design_menus( $where, $menu ) {
	foreach ( $menu ? array_keys( get_registered_nav_menus() ) : array() as $loc ) {
		if ( preg_match( '/primary|main|header|mobile/i', $loc ) ) { $where[ $loc ] = $menu; }
	}
	return $where;
}

function st_in_view() {
	static $is = null;
	if ( null === $is ) {
		// phpcs:ignore WordPress.Security.NonceVerification
		$given = isset( $_GET['st_view'] ) ? $_GET['st_view'] : ( $_COOKIE[ ST_VIEW_COOKIE ] ?? '' );
		$key   = (string) get_option( 'st_view_key', '' );
		$made  = (array) get_option( 'st_made', array() );
		$is    = $key && is_string( $given ) && hash_equals( $key, wp_unslash( $given ) ) && ! empty( $made['_home'] ) && 'live' !== get_option( 'pp_mode' ) && ! is_admin() && ! isset( $_REQUEST['customize_changeset_uuid'] ); // phpcs:ignore WordPress.Security.NonceVerification
	}
	return $is;
}

add_action(
	'init',
	function () {
		if ( ! isset( $_GET['st_view'] ) || is_admin() ) { return; } // phpcs:ignore WordPress.Security.NonceVerification
		$on = st_in_view();
		setcookie( ST_VIEW_COOKIE, $on ? st_view_key() : '', array( 'expires' => $on ? time() + 30 * DAY_IN_SECONDS : 1, 'path' => '/', 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) );
		nocache_headers();
		wp_safe_redirect( remove_query_arg( 'st_view' ) );
		exit;
	},
	0
);

add_action(
	'plugins_loaded',
	function () {
		if ( ! st_in_view() ) { return; }
		$made  = (array) get_option( 'st_made', array() );
		$slugs = array();
		$text  = array(); // old page => page with the new text
		foreach ( pp_design()['pages'] as $p ) {
			if ( ! empty( $made[ $p['slug'] ] ) ) { $slugs[ (int) $made[ $p['slug'] ] ] = $p['slug']; }
			if ( ! empty( $made[ $p['slug'] . ':new' ] ) ) { $text[ $p['slug'] ] = (int) $made[ $p['slug'] . ':new' ]; }
		}
		if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
		add_action( 'send_headers', function () { nocache_headers(); header( 'X-Robots-Tag: noindex, nofollow' ); } );
		add_action( 'wp_head', function () { echo '<meta name="st-view" content="on">' . "\n"; }, 0 );

		add_filter( 'pre_option_pp_mode', function () { return 'live'; } );
		add_filter( 'pre_option_show_on_front', function () { return 'page'; } );
		add_filter( 'pre_option_page_on_front', function () use ( $made ) { return (int) $made['_home']; } );

		// Theme options of the design, only in the answer to this request. Saving is blocked, so they can never reach the visitors by accident.
		$name = 'theme_mods_' . get_option( 'stylesheet' );
		$mods = function ( $old ) {
			static $busy = false;
			if ( $busy || ! did_action( 'after_setup_theme' ) ) { return $old; }
			$busy = true;
			$out  = st_design_options() + (array) $old;
			$menu = wp_get_nav_menu_object( 'Store design' );
			$out['nav_menu_locations'] = st_design_menus( (array) ( $out['nav_menu_locations'] ?? array() ), $menu ? $menu->term_id : 0 );
			$busy = false;
			return $out;
		};
		add_filter( 'option_' . $name, $mods );
		add_filter( 'default_option_' . $name, $mods );
		add_filter( 'pre_update_option_' . $name, function ( $new, $old ) { global $wpdb; return $wpdb ? maybe_unserialize( $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM $wpdb->options WHERE option_name = %s", 'theme_mods_' . get_option( 'stylesheet' ) ) ) ) : $old; }, 99, 2 ); // phpcs:ignore WordPress.DB

		// Drafts answer at their real addresses.
		$ours = $slugs + array( (int) $made['_home'] => '' );
		add_filter( 'page_link', function ( $link, $id ) use ( $slugs ) { return isset( $slugs[ $id ] ) && get_option( 'permalink_structure' ) ? home_url( user_trailingslashit( $slugs[ $id ] ) ) : $link; }, 10, 2 );
		add_filter(
			'posts_results',
			function ( $posts ) use ( $ours, $text ) {
				foreach ( (array) $posts as $p ) {
					if ( ! $p instanceof WP_Post || 'page' !== $p->post_type ) { continue; }
					if ( isset( $ours[ $p->ID ] ) ) { $p->post_status = 'publish'; continue; }
					$new = isset( $text[ $p->post_name ] ) ? get_post( $text[ $p->post_name ] ) : null;
					if ( $new && ! in_array( $p->ID, array_map( 'intval', (array) get_option( 'st_keep', array() ) ), true ) ) { $p->post_title = $new->post_title; $p->post_content = $new->post_content; $p->post_excerpt = ''; }
				}
				return $posts;
			}
		);
		// The search description of a new text belongs to the page it will replace.
		add_filter( 'get_post_metadata', function ( $value, $id, $key ) use ( $text ) { return '_st_desc' === $key && ( $new = $text[ (string) get_post_field( 'post_name', $id ) ] ?? 0 ) && $new !== (int) $id ? array( get_post_meta( $new, '_st_desc', true ) ) : $value; }, 10, 3 );
		add_action( 'template_redirect', function () { remove_action( 'template_redirect', 'redirect_canonical' ); }, 0 ); // it would send a draft to ?page_id=
	},
	1
);
