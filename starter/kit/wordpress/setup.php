<?php
/** WooCommerce > Store design: prepares everything as drafts, then one button makes it live and one button takes it back. */
defined( 'ABSPATH' ) || exit;

/** Flatsome theme options that carry the design. Only used when Flatsome is the theme. */
function st_flatsome_options( $footer_block ) {
	$d = pp_design();
	$c    = $d['colors'];
	$dark = ! empty( $d['dark'] ); // Flatsome calls light text on a dark ground "dark"
	return array(
		'color_primary' => $c['accent'], 'color_secondary' => $c['accent'], 'color_checkout' => $c['accent'], 'color_texts' => $c['ink'], 'type_headings_color' => $c['ink'], 'color_links' => $c['ink'], 'color_links_hover' => $c['muted'], 'color_divider' => $c['line'],
		'disable_fonts' => 1, 'button_radius' => $d['radius'], 'text_transform_section_titles' => 'none', 'text_transform_widget_titles' => 'none', 'text_transform_navigation' => 'none', 'text_transform_buttons' => 'none',
		'header_bg' => $c['bg'], 'header_color' => $dark ? 'dark' : 'light', 'header_height' => 84, 'header_divider' => 0, 'nav_uppercase' => 0, 'type_nav_color' => $c['ink'], 'type_nav_color_hover' => $c['muted'], 'header_icons_color' => $c['ink'],
		'product_next_prev_nav' => 0, 'product_info_share' => 0, 'footer_block' => $footer_block, 'back_to_top' => 0,
	);
}

/** Creates what is missing as drafts. Pages that already exist are never touched. */
function st_prepare() {
	$d    = pp_design();
	$log  = array();
	$made = (array) get_option( 'st_made', array() );
	foreach ( $d['pages'] as $p ) {
		$old = get_page_by_path( $p['slug'] );
		$sample = $old && 'publish' !== $old->post_status && preg_match( '/privacy-policy-tutorial|Suggested text:/', $old->post_content ); // WordPress's own unfinished example
		if ( $old && ! $sample && ( $made[ $p['slug'] ] ?? 0 ) !== $old->ID ) {
			$log[] = array( 'kept', $p['title'], 'publish' === $old->post_status ? 'A page with this address exists and was left alone. Compare it with the new text below.' : 'An unpublished page with this address exists, so the footer link would fail. Finish and publish it, or delete it and press Prepare again.', $old->ID );
			continue;
		}
		$id                  = wp_insert_post( array( 'ID' => $old ? $old->ID : 0, 'post_type' => 'page', 'post_status' => $old ? $old->post_status : 'draft', 'post_name' => $p['slug'], 'post_title' => $p['title'], 'post_excerpt' => $p['description'], 'post_content' => "<!-- wp:html -->\n" . $p['html'] . "\n<!-- /wp:html -->" ) );
		$made[ $p['slug'] ] = $id;
		$log[]               = array( 'ready', $p['title'], '', $id );
	}
	$content = '';
	foreach ( $d['home'] as $s ) {
		if ( 'story' === $s ) {
			foreach ( array_keys( $d['stories'] ) as $i ) {
				$content .= '[st_story number="' . ( $i + 1 ) . "\"]\n";
			}
		} else {
			$content .= '[st_' . $s . "]\n";
		}
	}
	$home = $made['_home'] ?? 0;
	$home = $home && get_post( $home ) ? $home : 0;
	$id   = wp_insert_post( array( 'ID' => $home, 'post_type' => 'page', 'post_status' => $home ? get_post_status( $home ) : 'draft', 'post_title' => $d['name'], 'post_name' => 'home-new-design', 'post_content' => $content ) );
	update_post_meta( $id, '_wp_page_template', 'st-full.php' );
	$made['_home'] = $id;
	$log[]         = array( 'ready', 'Home page', '', $id );
	if ( 'flatsome' === get_template() ) {
		foreach ( array( '_footer' => array( 'store-design-footer', 'Store design: footer', '[st_footer]' ), '_product' => array( 'store-design-product', 'Store design: product page', "[pp_product_top]\n[pp_product_details]" ) ) as $key => $b ) {
			if ( empty( $made[ $key ] ) || ! get_post( $made[ $key ] ) ) {
				$made[ $key ] = wp_insert_post( array( 'post_type' => 'blocks', 'post_status' => 'publish', 'post_name' => $b[0], 'post_title' => $b[1], 'post_content' => $b[2] ) );
			}
			$log[] = array( 'ready', $b[1], 'UX Block', $made[ $key ] );
		}
	}
	update_option( 'st_made', $made );
	return $log;
}

function st_menu() {
	$menu = wp_get_nav_menu_object( 'Store design' );
	if ( $menu ) {
		return $menu->term_id;
	}
	$id = wp_create_nav_menu( 'Store design' );
	if ( is_wp_error( $id ) ) {
		return 0;
	}
	$add = function ( $title, $url ) use ( $id ) { wp_update_nav_menu_item( $id, 0, array( 'menu-item-title' => $title, 'menu-item-url' => $url, 'menu-item-status' => 'publish' ) ); };
	$add( 'Shop all', wc_get_page_permalink( 'shop' ) );
	foreach ( pp_design()['categories'] as $c ) {
		$t = get_term_by( 'slug', $c['slug'], 'product_cat' );
		if ( $t ) {
			$add( $c['name'] ? $c['name'] : $t->name, get_term_link( $t ) );
		}
	}
	return $id;
}

/** Makes the prepared design visible. Everything it replaces is saved first. */
function st_go_live() {
	$made = (array) get_option( 'st_made', array() );
	if ( empty( $made['_home'] ) ) {
		return 'Press "Prepare" first.';
	}
	$old = array( 'mode' => get_option( 'pp_mode', 'preview' ), 'show_on_front' => get_option( 'show_on_front' ), 'page_on_front' => get_option( 'page_on_front' ), 'menus' => get_theme_mod( 'nav_menu_locations', array() ), 'theme' => get_stylesheet(), 'mods' => array(), 'published' => array() );
	$slugs = array_column( pp_design()['pages'], 'slug' );
	foreach ( $made as $key => $id ) {
		if ( ( '_home' === $key || in_array( $key, $slugs, true ) ) && 'draft' === get_post_status( $id ) ) {
			wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) );
			$old['published'][] = $id;
		}
	}
	if ( 'flatsome' === get_template() ) {
		$mods = get_theme_mods();
		foreach ( st_flatsome_options( 'store-design-footer' ) as $k => $v ) {
			$old['mods'][ $k ] = array_key_exists( $k, (array) $mods ) ? array( $mods[ $k ] ) : null;
			set_theme_mod( $k, $v );
		}
	}
	$menu = st_menu();
	if ( $menu ) {
		$where = $old['menus'];
		foreach ( array_keys( get_registered_nav_menus() ) as $loc ) {
			if ( preg_match( '/primary|main|header|mobile/i', $loc ) ) {
				$where[ $loc ] = $menu;
			}
		}
		set_theme_mod( 'nav_menu_locations', $where );
	}
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $made['_home'] );
	if ( ! get_option( 'st_backup' ) ) {
		update_option( 'st_backup', $old, false );
	}
	update_option( 'pp_mode', 'live' );
	return 'The new design is live. "Take back" restores the old store.';
}

function st_take_back() {
	$old = get_option( 'st_backup' );
	if ( ! $old ) {
		return 'Nothing to take back.';
	}
	if ( get_stylesheet() === $old['theme'] ) {
		foreach ( $old['mods'] as $k => $v ) {
			null === $v ? remove_theme_mod( $k ) : set_theme_mod( $k, $v[0] );
		}
		set_theme_mod( 'nav_menu_locations', $old['menus'] );
	}
	update_option( 'show_on_front', $old['show_on_front'] );
	update_option( 'page_on_front', $old['page_on_front'] );
	foreach ( $old['published'] as $id ) {
		wp_update_post( array( 'ID' => $id, 'post_status' => 'draft' ) );
	}
	update_option( 'pp_mode', 'preview' );
	delete_option( 'st_backup' );
	return 'The old store is back. The new design is kept as drafts.';
}

add_action( 'admin_menu', function () { add_submenu_page( 'woocommerce', 'Store design', 'Store design', 'manage_options', 'store-design', 'st_admin_page' ); }, 99 );

function st_admin_page() {
	$log  = array();
	$note = '';
	if ( isset( $_POST['st_do'] ) && current_user_can( 'manage_options' ) && check_admin_referer( 'st_design' ) ) {
		$do = sanitize_key( $_POST['st_do'] );
		if ( 'prepare' === $do ) { $log = st_prepare(); $note = 'Prepared. Visitors see no change yet.'; }
		if ( 'live' === $do ) { $note = st_go_live(); }
		if ( 'back' === $do ) { $note = st_take_back(); }
		if ( 'builder' === $do ) { update_option( 'pp_mode', 'builder' ); $note = 'Product pages now follow the product layout chosen in Flatsome > Theme Options > WooCommerce > Product page.'; }
	}
	$made    = (array) get_option( 'st_made', array() );
	$mode    = get_option( 'pp_mode', 'preview' );
	$product = wc_get_products( array( 'limit' => 1, 'status' => 'publish' ) );
	$button  = function ( $do, $label, $class = '' ) { echo '<form method="post" style="display:inline-block;margin:0 .5rem .5rem 0">'; wp_nonce_field( 'st_design' ); echo '<button class="button ' . esc_attr( $class ) . '" name="st_do" value="' . esc_attr( $do ) . '">' . esc_html( $label ) . '</button></form>'; };
	echo '<div class="wrap"><h1>Store design</h1>';
	if ( $note ) {
		echo '<div class="notice notice-info"><p>' . esc_html( $note ) . '</p></div>';
	}
	echo '<p>Visitors now see: <strong>' . ( 'live' === $mode ? 'the new design' : 'the old store' ) . '</strong>. Theme: ' . esc_html( get_template() ) . '</p><h2>1. Prepare</h2><p>Creates the home page and the information pages as drafts. Existing pages are not changed.</p>';
	$button( 'prepare', 'Prepare', 'button-primary' );
	if ( $log ) {
		echo '<table class="widefat striped" style="max-width:60rem"><tbody>';
		foreach ( $log as $l ) {
			echo '<tr><td>' . esc_html( $l[0] ) . '</td><td>' . esc_html( $l[1] ) . '</td><td>' . esc_html( $l[2] ) . '</td><td><a href="' . esc_url( add_query_arg( 'pp_preview', 1, 'publish' === get_post_status( $l[3] ) ? get_permalink( $l[3] ) : get_preview_post_link( $l[3] ) ) ) . '">Look</a> | <a href="' . esc_url( (string) get_edit_post_link( $l[3] ) ) . '">Edit</a></td></tr>';
		}
		echo '</tbody></table>';
	}
	echo '<h2>2. Look</h2><p>Only shop managers can open these.</p><p>';
	if ( ! empty( $made['_home'] ) ) {
		echo '<a class="button" href="' . esc_url( add_query_arg( 'pp_preview', 1, 'publish' === get_post_status( $made['_home'] ) ? get_permalink( $made['_home'] ) : get_preview_post_link( $made['_home'] ) ) ) . '">Home page</a> ';
	}
	if ( $product ) {
		echo '<a class="button" href="' . esc_url( add_query_arg( 'pp_preview', 1, $product[0]->get_permalink() ) ) . '">Product page</a>';
	}
	echo '</p><h2>3. Show it to visitors</h2><p>Only after the owner has said yes. The old settings are saved first.</p>';
	$button( 'live', 'Make the new design live', 'button-primary' );
	$button( 'back', 'Take back' );
	if ( 'flatsome' === get_template() ) {
		echo '<h2>Optional: product page in UX Builder</h2><p>Use the elements "Product page" and "Store design" in your own product layout.</p>';
		$button( 'builder', 'I place the product elements myself' );
	}
	echo '<h2>Texts of the information pages</h2>';
	foreach ( pp_design()['pages'] as $p ) {
		echo '<details style="max-width:60rem;background:#fff;border:1px solid #ccd0d4;padding:.6rem 1rem;margin:.4rem 0"><summary>' . esc_html( $p['title'] ) . ' (/' . esc_html( $p['slug'] ) . '/)</summary><textarea readonly rows="8" style="width:100%">' . esc_textarea( $p['html'] ) . '</textarea></details>';
	}
	echo '</div>';
}
