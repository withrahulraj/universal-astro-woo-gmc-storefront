<?php
/** WooCommerce > Store design: prepares everything as drafts, then one button makes it live and one button takes it back. */
defined( 'ABSPATH' ) || exit;

/** Flatsome theme options that carry the design. Only used when Flatsome is the theme. */
function st_flatsome_options( $footer_block ) {
	$d = pp_design();
	$c    = $d['colors'];
	$dark = ! empty( $d['dark'] ); // Flatsome calls light text on a dark ground "dark"
	// The announcement: HTML 1 in the top bar. The owner changes it in Theme Options > Header > Top bar.
	$top = empty( $d['announcement'] ) ? array() : array( 'topbar_show' => 1, 'topbar_elements_left' => array(), 'topbar_elements_center' => array( 'html' ), 'topbar_elements_right' => array(), 'header_mobile_elements_top' => array( 'html' ), 'topbar_left' => '<span data-announce>' . esc_html( $d['announcement'] ) . '</span>', 'topbar_bg' => $c['ink'], 'topbar_color' => $dark ? 'light' : 'dark', 'header_top_height' => 36 );
	return $top + array(
		'color_primary' => $c['accent'], 'color_secondary' => $c['accent'], 'color_checkout' => $c['accent'], 'color_texts' => $c['ink'], 'type_headings_color' => $c['ink'], 'color_links' => $c['ink'], 'color_links_hover' => $c['muted'], 'color_divider' => $c['line'],
		'disable_fonts' => 1, 'site_width' => 1376, 'content_bg' => $c['bg'], 'button_radius' => $d['radius'], 'text_transform_section_titles' => 'none', 'text_transform_widget_titles' => 'none', 'text_transform_navigation' => 'none', 'text_transform_buttons' => 'none',
		'header_bg' => empty( $d['bar'] ) ? $c['bg'] : $c['ink'], 'header_color' => $dark || ! empty( $d['bar'] ) ? 'dark' : 'light', 'header_height' => 84, 'header_divider' => 0, 'nav_uppercase' => 0, 'type_nav_color' => empty( $d['bar'] ) ? $c['ink'] : $c['bg'], 'type_nav_color_hover' => $c['muted'], 'header_icons_color' => empty( $d['bar'] ) ? $c['ink'] : $c['bg'],
		'product_next_prev_nav' => 0, 'product_sticky_cart' => 0, 'product_info_share' => 0, 'footer_block' => $footer_block, 'back_to_top' => 0,
	);
}

/** The home page as elements with their real words inside. */
function st_home_content() {
	$d   = pp_design();
	$el  = st_elements();
	$out = '';
	foreach ( $d['home'] as $s ) {
		$tag = 'st_' . $s;
		if ( 'story' === $s ) {
			foreach ( $d['stories'] as $i => $x ) {
				$out .= st_tag( $tag, array( 'number' => $i + 1, 'heading' => $x['heading'], 'text' => $x['text'], 'points' => implode( ' || ', $x['points'] ), 'label' => $x['label'], 'link' => $x['link'], 'product' => $x['product'], 'side' => $i % 2 ? 'right' : 'left', 'strong' => empty( $x['strong'] ) ? 'no' : 'yes' ) ) . "\n\n";
			}
		} elseif ( isset( $el[ $tag ] ) ) {
			$out .= st_tag( $tag, array_map( function ( $o ) { return $o[1]; }, $el[ $tag ]['options'] ) ) . "\n\n";
		}
	}
	return $out;
}
/** An information page: in Flatsome a section with a text element, which UX Builder can edit. Elsewhere plain HTML. */
function st_page_content( $p ) {
	if ( 'flatsome' !== get_template() || ! shortcode_exists( 'section' ) || ! shortcode_exists( 'col' ) ) {
		return "<!-- wp:html -->\n" . $p['html'] . "\n<!-- /wp:html -->";
	}
	$h1   = '<h1 class="st-title">' . esc_html( $p['title'] ) . '</h1>';
	$text = 0 === strpos( $p['html'], '<div class="st-page">' ) ? preg_replace( '/^<div class="st-page">/', '$0' . "\n" . $h1, $p['html'], 1 ) : $h1 . "\n" . $p['html'];
	return "[section]\n\n[row h_align=\"center\"]\n\n[col span=\"8\" span__sm=\"12\"]\n\n" . ( shortcode_exists( 'ux_text' ) ? "[ux_text]\n\n" . $text . "\n\n[/ux_text]" : $text ) . "\n\n[/col]\n\n[/row]\n\n[/section]";
}
/** Did somebody change this page after the plugin wrote it? Then it belongs to them. */
function st_is_edited( $id ) {
	$mark = get_post_meta( $id, '_st_written', true );
	return $mark && md5( trim( (string) get_post_field( 'post_content', $id, 'raw' ) ) ) !== $mark;
}
function st_write( $post ) {
	$id = wp_insert_post( wp_slash( $post ) );
	update_post_meta( $id, '_st_written', md5( trim( (string) get_post_field( 'post_content', $id, 'raw' ) ) ) );
	return $id;
}

/** The search description of a page. Not the excerpt: Flatsome prints that above the page. */
function st_describe( $id, $text ) {
	if ( ! $text ) { return; }
	update_post_meta( $id, '_st_desc', $text );
	foreach ( array( 'RANK_MATH_VERSION' => 'rank_math_description', 'WPSEO_VERSION' => '_yoast_wpseo_metadesc' ) as $plugin => $field ) {
		if ( defined( $plugin ) && ! get_post_meta( $id, $field, true ) ) { update_post_meta( $id, $field, $text ); }
	}
}
/** The page of the store that a new page is meant to replace: the same address, or the same subject under another address. */
function st_old_pages() {
	$made = (array) get_option( 'st_made', array() );
	$out  = array( 'same' => array(), 'double' => array() );
	foreach ( pp_design()['pages'] as $p ) {
		$id = (int) ( $made[ $p['slug'] . ':new' ] ?? 0 );
		if ( $id && get_post( $id ) ) { $out['same'][ $p['slug'] ] = $id; }
	}
	$kinds = array( 'returns' => '/refund|return/i', 'shipping' => '/shipping|delivery/i', 'track' => '/track/i', 'privacy' => '/privacy/i', 'terms' => '/terms/i', 'contact' => '/contact/i', 'about' => '/about/i', 'faq' => '/faq|questions/i', 'sizes' => '/siz(e|ing)/i' );
	$ours  = array_column( pp_design()['pages'], 'slug', 'key' );
	$skip  = array_map( 'intval', array( get_option( 'page_on_front' ), get_option( 'woocommerce_shop_page_id' ), get_option( 'woocommerce_cart_page_id' ), get_option( 'woocommerce_checkout_page_id' ), get_option( 'woocommerce_myaccount_page_id' ) ) );
	foreach ( get_pages( array( 'post_status' => 'publish' ) ) as $page ) {
		foreach ( $kinds as $kind => $re ) {
			if ( isset( $ours[ $kind ] ) && ! in_array( $page->post_name, $ours, true ) && ! in_array( $page->ID, $skip, true ) && ! in_array( $page->ID, array_map( 'intval', $made ), true ) && preg_match( $re, $page->post_name ) ) {
				$out['double'][ $page->ID ] = $ours[ $kind ];
				break;
			}
		}
	}
	return $out;
}
/** Puts the new text into pages that already existed, and sends second pages about one subject to the page that stays. The old text is kept with the page. */
function st_put_pages() {
	$old  = st_old_pages();
	$keep = array_map( 'intval', (array) get_option( 'st_keep', array() ) );
	$n    = 0;
	foreach ( $old['same'] as $slug => $new_id ) {
		$page = get_page_by_path( $slug );
		$new  = get_post( $new_id );
		if ( ! $page || in_array( $page->ID, $keep, true ) || get_post_meta( $page->ID, '_st_old', true ) ) { continue; }
		update_post_meta( $page->ID, '_st_old', wp_slash( array( 'title' => $page->post_title, 'content' => $page->post_content, 'excerpt' => $page->post_excerpt, 'template' => (string) get_page_template_slug( $page->ID ) ) ) );
		st_write( array( 'ID' => $page->ID, 'post_type' => 'page', 'post_status' => $page->post_status, 'post_name' => $page->post_name, 'post_title' => $new->post_title, 'post_excerpt' => '', 'post_content' => $new->post_content ) );
		update_post_meta( $page->ID, '_wp_page_template', 'default' );
		st_describe( $page->ID, (string) get_post_meta( $new_id, '_st_desc', true ) );
		$n++;
	}
	$to = array();
	foreach ( $old['double'] as $id => $slug ) {
		$target = get_page_by_path( $slug );
		if ( $target && 'publish' === $target->post_status && ! in_array( $id, $keep, true ) ) { $to[ $id ] = $target->ID; }
	}
	update_option( 'st_redirect', $to );
	return array( $n, count( $to ) );
}
function st_put_pages_back() {
	foreach ( get_posts( array( 'post_type' => 'page', 'post_status' => 'any', 'numberposts' => -1, 'meta_key' => '_st_old' ) ) as $page ) { // phpcs:ignore WordPress.DB.SlowDBQuery
		$o = get_post_meta( $page->ID, '_st_old', true );
		wp_update_post( wp_slash( array( 'ID' => $page->ID, 'post_title' => $o['title'], 'post_content' => $o['content'], 'post_excerpt' => $o['excerpt'] ) ) );
		update_post_meta( $page->ID, '_wp_page_template', $o['template'] ? $o['template'] : 'default' );
		delete_post_meta( $page->ID, '_st_old' );
		delete_post_meta( $page->ID, '_st_written' );
	}
	delete_option( 'st_redirect' );
}
add_action(
	'template_redirect',
	function () {
		$to = (array) get_option( 'st_redirect', array() );
		if ( is_page() && 'live' === get_option( 'pp_mode' ) && isset( $to[ get_queried_object_id() ] ) && ! is_preview() ) {
			$url = get_permalink( $to[ get_queried_object_id() ] );
			if ( $url && 'publish' === get_post_status( $to[ get_queried_object_id() ] ) ) { nocache_headers(); wp_safe_redirect( $url, 301 ); exit; }
		}
	},
	1
);

/** Safety net: a product or page text that suddenly becomes much shorter is kept, whoever or whatever changed it. */
add_action(
	'post_updated',
	function ( $id, $after, $before ) {
		if ( ! in_array( $after->post_type, array( 'product', 'page' ), true ) || ! empty( $GLOBALS['st_restoring'] ) ) { return; }
		$count = function ( $p ) { return str_word_count( wp_strip_all_tags( strip_shortcodes( $p->post_excerpt . ' ' . $p->post_content ) ) ); };
		$was   = $count( $before );
		$known = get_post_meta( $id, '_st_longer', true );
		if ( $was >= 80 && $count( $after ) < $was * 0.7 && ( ! $known || $was > $known['words'] ) ) {
			update_post_meta( $id, '_st_longer', wp_slash( array( 'words' => $was, 'content' => $before->post_content, 'excerpt' => $before->post_excerpt, 'on' => gmdate( 'Y-m-d H:i' ) ) ) );
		}
	},
	10,
	3
);
function st_shorter() {
	$out = array();
	foreach ( get_posts( array( 'post_type' => array( 'product', 'page' ), 'post_status' => 'any', 'numberposts' => -1, 'meta_key' => '_st_longer' ) ) as $p ) { // phpcs:ignore WordPress.DB.SlowDBQuery
		$x   = get_post_meta( $p->ID, '_st_longer', true );
		$now = str_word_count( wp_strip_all_tags( strip_shortcodes( $p->post_excerpt . ' ' . $p->post_content ) ) );
		if ( $now < $x['words'] * 0.7 ) { $out[ $p->ID ] = array( $p->post_title, $x['words'], $now, $x['on'] ); }
	}
	return $out;
}
function st_restore( $id ) {
	$x = get_post_meta( $id, '_st_longer', true );
	if ( ! $x ) { return false; }
	$GLOBALS['st_restoring'] = true;
	wp_update_post( wp_slash( array( 'ID' => $id, 'post_content' => $x['content'], 'post_excerpt' => $x['excerpt'] ) ) );
	$GLOBALS['st_restoring'] = false;
	delete_post_meta( $id, '_st_longer' );
	return true;
}

/** Creates what is missing as drafts. Pages that already exist, and pages you edited, are never touched. */
function st_prepare() {
	$d    = pp_design();
	$log  = array();
	$made = (array) get_option( 'st_made', array() );
	foreach ( $d['pages'] as $p ) {
		$old = get_page_by_path( $p['slug'] );
		$sample = $old && 'publish' !== $old->post_status && preg_match( '/privacy-policy-tutorial|Suggested text:/', $old->post_content ); // WordPress's own unfinished example
		if ( $old && ! $sample && ( $made[ $p['slug'] ] ?? 0 ) !== $old->ID ) {
			if ( 'publish' !== $old->post_status ) {
				$log[] = array( 'kept', $p['title'], 'An unpublished page with this address exists, so the footer link would fail. Finish and publish it, or delete it and press Prepare again.', $old->ID );
				continue;
			}
			// The store has this page already. The new text waits as a draft and goes into the old page when the design goes live, so that all pages speak with one voice.
			if ( st_is_edited( $old->ID ) ) {
				$log[] = array( 'yours', $p['title'], 'You edited this page, so it was left alone.', $old->ID );
				continue;
			}
			if ( get_post_meta( $old->ID, '_st_old', true ) ) { // Already ours: only refresh it.
				st_write( array( 'ID' => $old->ID, 'post_type' => 'page', 'post_status' => 'publish', 'post_name' => $old->post_name, 'post_title' => $p['title'], 'post_excerpt' => '', 'post_content' => st_page_content( $p ) ) );
				st_describe( $old->ID, $p['description'] );
				$log[] = array( 'ready', $p['title'], '', $old->ID );
				continue;
			}
			$key = $p['slug'] . ':new';
			$new = (int) ( $made[ $key ] ?? 0 );
			if ( $new && get_post( $new ) && st_is_edited( $new ) ) {
				$log[] = array( 'yours', $p['title'] . ' (new text)', 'You edited the new text. It replaces the old page when the design goes live.', $new );
				continue;
			}
			$new          = st_write( array( 'ID' => $new && get_post( $new ) ? $new : 0, 'post_type' => 'page', 'post_status' => 'draft', 'post_name' => $p['slug'] . '-new-text', 'post_title' => $p['title'], 'post_content' => st_page_content( $p ) ) );
			$made[ $key ] = $new;
			st_describe( $new, $p['description'] );
			$log[] = array( 'new text', $p['title'], 'The store has this page already. Read both: facts that are only in the old one belong in the settings. The new text goes into the old page when the design goes live.', $new );
			continue;
		}
		if ( $old && ! $sample && st_is_edited( $old->ID ) ) {
			$log[] = array( 'yours', $p['title'], 'You edited this page, so it was left alone.', $old->ID );
			continue;
		}
		$id                  = st_write( array( 'ID' => $old ? $old->ID : 0, 'post_type' => 'page', 'post_status' => $old ? $old->post_status : 'draft', 'post_name' => $p['slug'], 'post_title' => $p['title'], 'post_excerpt' => '', 'post_content' => st_page_content( $p ) ) );
		st_describe( $id, $p['description'] );
		$made[ $p['slug'] ] = $id;
		$log[]               = array( 'ready', $p['title'], '', $id );
	}
	update_option( 'st_made', $made );
	// Two pages about the same subject say two different things sooner or later.
	foreach ( st_old_pages()['double'] as $id => $slug ) {
		$log[] = array( 'double', get_the_title( $id ), 'A second page about the same subject as /' . $slug . '/. When the design is live, visitors are sent there. The page itself stays.', $id );
	}
	$home = $made['_home'] ?? 0;
	$home = $home && get_post( $home ) ? $home : 0;
	if ( $home && st_is_edited( $home ) ) {
		$log[] = array( 'yours', 'Home page', 'You edited this page, so it was left alone.', $home );
	} else {
		$id = st_write( array( 'ID' => $home, 'post_type' => 'page', 'post_status' => $home ? get_post_status( $home ) : 'draft', 'post_title' => $d['name'], 'post_name' => 'home-new-design', 'post_content' => st_home_content() ) );
		// Flatsome's own full-width template, because UX Builder is made for it.
		update_post_meta( $id, '_wp_page_template', 'flatsome' === get_template() && locate_template( 'page-blank.php' ) ? 'page-blank.php' : 'st-full.php' );
		$made['_home'] = $id;
		$log[]         = array( 'ready', 'Home page', 'flatsome' === get_template() ? 'Edit it with UX Builder' : '', $id );
	}
	if ( 'flatsome' === get_template() ) {
		foreach ( array( '_footer' => array( 'store-design-footer', 'Store design: footer', st_tag( 'st_footer', array_map( function ( $o ) { return $o[1]; }, st_elements()['st_footer']['options'] ) ) ), '_product' => array( 'store-design-product', 'Store design: product page', "[pp_product_top]\n[pp_product_details]" ) ) as $key => $b ) {
			if ( empty( $made[ $key ] ) || ! get_post( $made[ $key ] ) ) {
				$made[ $key ] = wp_insert_post( array( 'post_type' => 'blocks', 'post_status' => 'publish', 'post_name' => $b[0], 'post_title' => $b[1], 'post_content' => $b[2] ) );
			}
			$log[] = array( 'ready', $b[1], 'UX Block', $made[ $key ] );
		}
	}
	update_option( 'st_made', $made );
	st_menu(); // waits without a place in the header until the design is live
	st_view_key();
	return $log;
}

/** The pages that every visitor looks for in the header, in this order. */
function st_menu_plan() {
	$d    = pp_design();
	$slug = array_column( $d['pages'], 'slug', 'key' );
	$url  = function ( $key ) use ( $slug ) { $p = isset( $slug[ $key ] ) ? get_page_by_path( $slug[ $key ] ) : null; return ! $p ? '' : ( 'publish' === $p->post_status || ! get_option( 'permalink_structure' ) ? get_permalink( $p ) : home_url( user_trailingslashit( $slug[ $key ] ) ) ); };
	return array_filter(
		array(
			array( 'Home', home_url( '/' ), '' ),
			array( 'Shop', wc_get_page_permalink( 'shop' ), 'st-auto' ),
			array( 'About us', $url( 'about' ), '' ),
			array( 'Contact us', $url( 'contact' ), '' ),
			array( 'Track order', $url( 'track' ), '' ),
			array( 'FAQ', $url( 'faq' ), '' ),
		),
		function ( $x ) { return (bool) $x[1]; }
	);
}
/** Entries of the plan that a menu does not have yet, compared by address. */
function st_menu_gaps( $menu_id ) {
	$path = function ( $u ) { return untrailingslashit( (string) wp_parse_url( $u, PHP_URL_PATH ) ); };
	$have = array_map( function ( $i ) use ( $path ) { return $path( $i->url ); }, (array) wp_get_nav_menu_items( $menu_id ) );
	return array_filter( st_menu_plan(), function ( $x ) use ( $have, $path ) { return ! in_array( $path( $x[1] ), $have, true ); } );
}
function st_menu_add( $menu_id, $rows ) {
	foreach ( $rows as $x ) {
		wp_update_nav_menu_item( $menu_id, 0, array( 'menu-item-title' => $x[0], 'menu-item-url' => $x[1], 'menu-item-classes' => $x[2], 'menu-item-status' => 'publish' ) );
	}
	return count( $rows );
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
	st_menu_add( $id, st_menu_plan() );
	return $id;
}

/** Makes the prepared design visible. Everything it replaces is saved first. */
function st_go_live() {
	if ( ! empty( pp_design()['hold'] ) ) {
		return 'Not made live. ' . implode( ' ', array_map( function ( $x ) { return rtrim( $x, '.' ) . '.'; }, pp_design()['hold'] ) ) . ' Solve this in the design files, build the plugin again and upload it.';
	}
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
	st_put_pages();
	if ( 'flatsome' === get_template() ) {
		$mods = get_theme_mods();
		foreach ( st_design_options() as $k => $v ) {
			$old['mods'][ $k ] = array_key_exists( $k, (array) $mods ) ? array( $mods[ $k ] ) : null;
			set_theme_mod( $k, $v );
		}
	}
	$menu = st_menu();
	if ( $menu ) {
		set_theme_mod( 'nav_menu_locations', st_design_menus( (array) $old['menus'], $menu ) );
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
	st_put_pages_back();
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
		if ( 'newkey' === $do ) { st_view_key( true ); $note = 'New link made.'; }
		if ( 'live' === $do ) { $note = st_go_live(); }
		if ( 'back' === $do ) { $note = st_take_back(); }
		if ( 'keep' === $do ) { update_option( 'st_keep', array_map( 'absint', (array) ( $_POST['st_keep'] ?? array() ) ) ); $note = 'Saved.'; }
		if ( 'pages' === $do && 'live' === get_option( 'pp_mode' ) ) {
			$x    = empty( pp_design()['hold'] ) ? st_put_pages() : null;
			$note = $x ? sprintf( '%d pages have the new text, %d second pages lead to the page that stays.', $x[0], $x[1] ) : 'Not done. ' . implode( ' ', pp_design()['hold'] );
		}
		if ( 'menu' === $do ) { $m = wp_get_nav_menu_object( 'Store design' ); $note = $m ? st_menu_add( $m->term_id, st_menu_gaps( $m->term_id ) ) . ' entries were added at the end of the menu. Put them in order under Appearance > Menus.' : 'The menu does not exist yet. It is made when the design goes live.'; }
		if ( 'restore' === $do ) { $n = 0; foreach ( array_map( 'absint', (array) ( $_POST['st_ids'] ?? array() ) ) as $id ) { $n += st_restore( $id ) ? 1 : 0; } $note = $n . ' texts are back as they were.'; }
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
	echo '<p>Visitors now see: <strong>' . ( 'live' === $mode ? 'the new design' : 'the old store' ) . '</strong>. Theme: ' . esc_html( get_template() ) . '</p><h2>1. Prepare</h2><p>Creates the home page and the information pages as drafts. Existing pages stay as they are until the design goes live.</p>';
	$button( 'prepare', 'Prepare', 'button-primary' );
	if ( $log ) {
		echo '<table class="widefat striped" style="max-width:60rem"><tbody>';
		foreach ( $log as $l ) {
			echo '<tr><td>' . esc_html( $l[0] ) . '</td><td>' . esc_html( $l[1] ) . '</td><td>' . esc_html( $l[2] ) . '</td><td><a href="' . esc_url( add_query_arg( 'pp_preview', 1, 'publish' === get_post_status( $l[3] ) ? get_permalink( $l[3] ) : get_preview_post_link( $l[3] ) ) ) . '">Look</a> | <a href="' . esc_url( (string) get_edit_post_link( $l[3] ) ) . '">Edit</a></td></tr>';
		}
		echo '</tbody></table>';
	}
	$short = st_shorter();
	if ( $short ) {
		echo '<div class="notice notice-error inline" style="max-width:58rem"><p><strong>' . count( $short ) . ' texts became much shorter.</strong> The longer text was kept. Choose which ones come back.</p><form method="post">';
		wp_nonce_field( 'st_design' );
		foreach ( $short as $id => $x ) { echo '<label style="display:block"><input type="checkbox" name="st_ids[]" value="' . (int) $id . '" checked> ' . esc_html( sprintf( '%s: %d words, now %d (%s)', $x[0], $x[1], $x[2], $x[3] ) ) . '</label>'; }
		echo '<p><button class="button button-primary" name="st_do" value="restore">Bring the longer texts back</button></p></form></div>';
	}
	$menu = wp_get_nav_menu_object( 'Store design' );
	$gaps = $menu ? st_menu_gaps( $menu->term_id ) : array();
	if ( $gaps ) {
		echo '<h2>Menu</h2><p>The menu in the header has no ' . esc_html( implode( ', ', array_column( $gaps, 0 ) ) ) . '.</p>';
		$button( 'menu', 'Add them to the menu', '' );
	}
	$pages = st_old_pages();
	$rows  = array();
	foreach ( $pages['same'] as $slug => $new ) { $p = get_page_by_path( $slug ); if ( $p && ! get_post_meta( $p->ID, '_st_old', true ) ) { $rows[ $p->ID ] = array( $p->post_title, 'gets the new text', $new ); } }
	foreach ( $pages['double'] as $id => $slug ) { $rows[ $id ] = array( get_the_title( $id ), 'leads to /' . $slug . '/', 0 ); }
	if ( $rows ) {
		$keep = array_map( 'intval', (array) get_option( 'st_keep', array() ) );
		echo '<h2>Pages the store had before</h2><p>When the design goes live, these change as shown. The old text is kept with the page, and "Take back" restores it. Tick a page to leave it as it is.</p><form method="post">';
		wp_nonce_field( 'st_design' );
		foreach ( $rows as $id => $r ) { echo '<label style="display:block"><input type="checkbox" name="st_keep[]" value="' . (int) $id . '"' . checked( in_array( (int) $id, $keep, true ), true, false ) . '> leave "' . esc_html( $r[0] ) . '" as it is (otherwise it ' . esc_html( $r[1] ) . ')</label>'; }
		echo '<p><button class="button" name="st_do" value="keep">Save this choice</button></p></form>';
		if ( 'live' === $mode ) { $button( 'pages', 'The design is live already: change these pages now', 'button-primary' ); }
	}
	echo '<h2>2. Look</h2>';
	if ( ! empty( $made['_home'] ) && 'live' !== $mode ) {
		echo '<p><strong>Private view:</strong> the whole store as it will look, at its real addresses. Only a browser that opened this link sees it. Visitors and Google see the old store.</p><p><input type="text" readonly class="large-text code" style="max-width:48rem" value="' . esc_attr( st_view_link() ) . '" onclick="this.select()"></p><p><a class="button button-primary" target="_blank" href="' . esc_url( st_view_link() ) . '">Open the private view</a> ';
		$button( 'newkey', 'Make a new link, the old one stops working' );
		echo '</p>';
	}
	echo '<p>Single pages, for shop managers:</p><p>';
	if ( ! empty( $made['_home'] ) ) {
		echo '<a class="button" href="' . esc_url( add_query_arg( 'pp_preview', 1, 'publish' === get_post_status( $made['_home'] ) ? get_permalink( $made['_home'] ) : get_preview_post_link( $made['_home'] ) ) ) . '">Home page</a> ';
	}
	if ( $product ) {
		echo '<a class="button" href="' . esc_url( add_query_arg( 'pp_preview', 1, $product[0]->get_permalink() ) ) . '">Product page</a>';
	}
	echo '</p><h2>3. Show it to visitors</h2><p>Only after the owner has said yes. The old settings are saved first.</p>';
	if ( ! empty( pp_design()['hold'] ) ) {
		echo '<div class="notice notice-warning inline"><p><strong>Not to be published yet</strong></p><ul style="list-style:disc;padding-left:1.5rem"><li>' . implode( '</li><li>', array_map( 'esc_html', pp_design()['hold'] ) ) . '</li></ul></div>';
	}
	$button( 'live', 'Make the new design live', 'button-primary' );
	$button( 'back', 'Take back' );
	if ( 'flatsome' === get_template() ) {
		echo '<h2>Optional: product page in UX Builder</h2><p>Use the elements "Product page" and "Store design" in your own product layout.</p>';
		$button( 'builder', 'I place the product elements myself' );
	}
	$edit = function ( $id, $label ) { $id = (int) $id; if ( $id && get_post( $id ) ) { echo '<a class="button" href="' . esc_url( (string) get_edit_post_link( $id ) ) . '">' . esc_html( $label ) . '</a> '; } };
	echo '<h2>Edit later</h2><p>Your changes stay: a new version of the design never writes over a page that you edited.' . ( 'flatsome' === get_template() ? ' Open a page and press "Edit with UX Builder".' : '' ) . '</p><p>';
	$edit( $made['_home'] ?? 0, 'Home page' );
	$edit( $made['_footer'] ?? 0, 'Footer' );
	$edit( $made['_product'] ?? 0, 'Product page' );
	echo '<a class="button button-primary" href="' . esc_url( admin_url( 'customize.php?autofocus[section]=st_set' ) ) . '">Phone, address, hours, shipping line, layouts</a> ';
	if ( 'flatsome' === get_template() ) {
		echo '<a class="button" href="' . esc_url( admin_url( 'customize.php' ) ) . '">Colors, fonts, width, header</a>';
	}
	echo '</p><h2>Texts of the information pages</h2>';
	foreach ( pp_design()['pages'] as $p ) {
		echo '<details style="max-width:60rem;background:#fff;border:1px solid #ccd0d4;padding:.6rem 1rem;margin:.4rem 0"><summary>' . esc_html( $p['title'] ) . ' (/' . esc_html( $p['slug'] ) . '/)</summary><textarea readonly rows="8" style="width:100%">' . esc_textarea( $p['html'] ) . '</textarea></details>';
	}
	echo '</div>';
}
