<?php
/**
 * One place for everything that appears on more than one page.
 * Colors, fonts, width, corners: Flatsome > Theme Options (the design follows them).
 * Phone, email, address, hours, shipping line, layouts: Customizer > "Store design", in Flatsome the same Theme Options screen.
 */
defined( 'ABSPATH' ) || exit;

/** The fields of the "Store design" screen: key => label, kind, choices. An empty field means "as designed". */
function st_fields() {
	$as = array( '' => 'As designed' );
	return array(
		'phone'         => array( 'Phone', 'text' ),
		'email'         => array( 'Email', 'text' ),
		'address'       => array( 'Address', 'textarea' ),
		'hours'         => array( 'Opening hours, one line for each group of days', 'textarea' ),
		'ship_text'     => array( 'Shipping, short', 'text' ),
		'ship_detail'   => array( 'Shipping, second line', 'text' ),
		'return_text'   => array( 'Returns, short', 'text' ),
		'return_detail' => array( 'Returns, second line', 'text' ),
		'about'         => array( 'Footer: one line about the store', 'textarea' ),
		'ask'           => array( 'Question above the footer', 'text' ),
		'footer'        => array( 'Footer', 'select', $as + array( 'plain' => 'Columns', 'statement' => 'Large name on dark', 'help' => 'Question first', 'center' => 'Centered', 'split' => 'Colored block' ) ),
		'gallery'       => array( 'Product page: photos', 'select', $as + array( 'stage' => 'To the edge of the screen', 'mosaic' => 'Mosaic', 'thumbs' => 'Thumbnails', 'stack' => 'One below the other' ) ),
		'side'          => array( 'Product page: buying column', 'select', $as + array( 'right' => 'Right', 'left' => 'Left' ) ),
		'buy'           => array( 'Product page: ground of the buying column', 'select', $as + array( 'plain' => 'Plain', 'card' => 'Framed', 'tint' => 'Soft color' ) ),
		'facts'         => array( 'Product page: shipping and returns', 'select', $as + array( 'list' => 'List', 'row' => 'Row' ) ),
		'story'         => array( 'Product page: ground of the reasons', 'select', $as + array( 'tint' => 'Soft color', 'plain' => 'Plain', 'strong' => 'Dark' ) ),
		'details'       => array( 'Product page: details', 'select', $as + array( 'index' => 'Headings left, text right', 'accordion' => 'Open one by one', 'open' => 'All open' ) ),
		'accent'        => array( 'Accent color. In Flatsome only until the design is live, then: Theme Options, Style, Colors', 'color' ),
		'surface'       => array( 'Soft ground', 'color' ),
		'muted'         => array( 'Quiet text', 'color' ),
	);
}

add_action(
	'customize_register',
	function ( $wp ) {
		$wp->add_section( 'st_set', array( 'title' => 'Store design', 'priority' => 1, 'description' => 'Used on every page: header, footer, contact page, product pages. An empty field keeps the design. When you change shipping or returns, change the policy pages too.' ) );
		foreach ( st_fields() as $key => $f ) {
			$id = 'st_set[' . $key . ']';
			$wp->add_setting( $id, array( 'type' => 'option', 'default' => '', 'capability' => 'manage_woocommerce', 'sanitize_callback' => 'color' === $f[1] ? 'sanitize_hex_color' : ( 'textarea' === $f[1] ? 'sanitize_textarea_field' : 'sanitize_text_field' ) ) );
			if ( 'color' === $f[1] ) {
				$wp->add_control( new WP_Customize_Color_Control( $wp, 'st_set_' . $key, array( 'label' => $f[0], 'section' => 'st_set', 'settings' => $id ) ) );
			} else {
				$wp->add_control( 'st_set_' . $key, array( 'label' => $f[0], 'section' => 'st_set', 'settings' => $id, 'type' => $f[1], 'choices' => $f[2] ?? array() ) );
			}
		}
	}
);

function st_set( $key ) {
	$all = (array) get_option( 'st_set', array() );
	return isset( $all[ $key ] ) ? trim( (string) $all[ $key ] ) : '';
}
function st_tel( $phone ) { return '<a href="tel:' . esc_attr( preg_replace( '/[^+\d]/', '', $phone ) ) . '">' . esc_html( $phone ) . '</a>'; }
function st_mail( $email ) { return '<a href="mailto:' . esc_attr( $email ) . '">' . esc_html( $email ) . '</a>'; }
function st_rows( $text ) { return implode( '<br>', array_map( 'esc_html', array_filter( array_map( 'trim', preg_split( '/[\r\n]+/', (string) $text ) ) ) ) ); }

/** The design file with the owner's own settings on top. */
function st_merge( $d ) {
	$c = $d['contact'];
	foreach ( array( 'phone', 'email', 'address', 'hours' ) as $k ) {
		$c[ $k ] = '' !== st_set( $k ) ? st_set( $k ) : (string) $c[ $k ];
	}
	$d['contact'] = $c;
	foreach ( array( 'gallery', 'side', 'buy', 'facts', 'story', 'details' ) as $k ) {
		if ( '' !== st_set( $k ) ) { $d['layout'][ $k ] = st_set( $k ); }
	}
	foreach ( $d['facts'] as $i => $f ) {
		$kind = array( 'truck' => 'ship', 'undo-2' => 'return' )[ $f['icon'] ] ?? '';
		if ( $kind && '' !== st_set( $kind . '_text' ) ) { $d['facts'][ $i ]['text'] = st_set( $kind . '_text' ); }
		if ( $kind && '' !== st_set( $kind . '_detail' ) ) { $d['facts'][ $i ]['detail'] = st_set( $kind . '_detail' ); }
		if ( 'headset' === $f['icon'] ) {
			$hours = preg_match( '/[\r\n]/', trim( $c['hours'] ) ) || mb_strlen( $c['hours'] ) > 45 ? '' : $c['hours'];
			$d['facts'][ $i ]['detail'] = implode( ', ', array_filter( array( $c['phone'] ? $c['phone'] : $c['email'], $hours ) ) );
		}
	}
	if ( '' !== st_set( 'about' ) ) { $d['footer']['about'] = st_set( 'about' ); }
	if ( '' !== st_set( 'ask' ) ) { $d['words']['ask'] = st_set( 'ask' ); }
	if ( '' !== st_set( 'footer' ) ) { $d['footer']['style'] = st_set( 'footer' ); $d['footer']['light'] = 'statement' !== st_set( 'footer' ); }
	$reach = array_filter( array( $c['phone'] ? st_tel( $c['phone'] ) : '', $c['email'] ? st_mail( $c['email'] ) : '' ) );
	$help  = 'help' === $d['footer']['style'] && $reach;
	$plain = function ( $x ) { return preg_replace( '/[^a-z0-9]/', '', strtolower( (string) $x ) ); };
	// Name only when the legal name differs from the name above it. Phone and email once: the question row already shows them.
	$parts = array(
		implode( '<br>', array_filter( array( $c['legal'] && $plain( $c['legal'] ) !== $plain( $d['name'] ) ? esc_html( $c['legal'] ) : '', st_rows( $c['address'] ) ) ) ),
		$help ? '' : implode( '<br>', $reach ),
		$c['hours'] ? '<small>Hours</small>' . st_rows( $c['hours'] ) : '',
	);
	$d['footer']['address'] = '<p>' . implode( '</p><p>', array_filter( $parts ) ) . '</p>';
	$d['footer']['ask']     = $help ? implode( ' &nbsp; ', $reach ) : '';
	return $d;
}

/** Contact details inside the information pages, so that one change reaches every page. */
foreach ( array( 'phone', 'email', 'address', 'hours' ) as $st_key ) {
	add_shortcode(
		'st_' . $st_key,
		function () use ( $st_key ) {
			$v = pp_design()['contact'][ $st_key ];
			return ! $v ? '' : ( 'phone' === $st_key ? st_tel( $v ) : ( 'email' === $st_key ? st_mail( $v ) : st_rows( $v ) ) );
		}
	);
}

/** Dark or light words on this color? */
function st_ink_on( $hex, $dark = '#111111', $light = '#ffffff' ) {
	$hex = ltrim( (string) $hex, '#' );
	$hex = 3 === strlen( $hex ) ? preg_replace( '/(.)/', '$1$1', $hex ) : $hex;
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) { return $light; }
	$sum = 0;
	foreach ( array( 0.2126, 0.7152, 0.0722 ) as $i => $w ) {
		$v    = hexdec( substr( $hex, $i * 2, 2 ) ) / 255;
		$sum += $w * ( $v <= 0.03928 ? $v / 12.92 : pow( ( $v + 0.055 ) / 1.055, 2.4 ) );
	}
	return $sum > 0.36 ? $dark : $light;
}

/** Flatsome's Theme Options drive the design from the moment it is live. Before that they still belong to the old look. */
function st_global_css() {
	$d    = pp_design();
	$vars = array();
	foreach ( array( 'surface', 'muted' ) as $k ) {
		if ( '' !== st_set( $k ) ) { $vars[ $k ] = st_set( $k ); }
	}
	if ( '' !== st_set( 'accent' ) ) { $vars['accent'] = st_set( 'accent' ); $vars['accent-ink'] = st_ink_on( $vars['accent'] ); }
	if ( 'flatsome' === get_template() && 'live' === get_option( 'pp_mode' ) ) {
		$color = function ( $name ) { $v = trim( (string) get_theme_mod( $name, '' ) ); return preg_match( '/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%\/]+\))$/i', $v ) ? $v : ''; };
		foreach ( array( 'accent' => 'color_primary', 'ink' => 'color_texts', 'line' => 'color_divider', 'bg' => 'content_bg', 'head' => 'header_bg' ) as $var => $mod ) {
			if ( $color( $mod ) ) { $vars[ $var ] = $color( $mod ); }
		}
		if ( isset( $vars['accent'] ) && strtolower( $vars['accent'] ) !== strtolower( $d['colors']['accent'] ) ) { $vars['accent-ink'] = st_ink_on( $vars['accent'] ); }
		if ( isset( $vars['head'] ) ) { $vars['head-ink'] = st_ink_on( $vars['head'], $vars['ink'] ?? $d['colors']['ink'] ); }
		if ( $color( 'topbar_bg' ) ) { $vars['top-ink'] = st_ink_on( $color( 'topbar_bg' ) ); }
		$radius = trim( (string) get_theme_mod( 'button_radius', '' ) );
		if ( preg_match( '/^\d+(\.\d+)?(px|rem|em|%)?$/', $radius ) ) { $vars['radius'] = is_numeric( $radius ) ? $radius . 'px' : $radius; $vars['radius-control'] = $vars['radius']; }
		$width = (int) get_theme_mod( 'site_width', 0 );
		if ( $width > 700 ) { $vars['width'] = $width . 'px'; }
		// "Disable Google fonts" is on: the design's own fonts. Off: the fonts chosen under Typography.
		if ( ! get_theme_mod( 'disable_fonts', 0 ) ) {
			foreach ( array( 'body' => 'type_texts', 'display' => 'type_headings' ) as $var => $mod ) {
				$font = get_theme_mod( $mod );
				if ( is_array( $font ) && ! empty( $font['font-family'] ) ) { $vars[ $var ] = '"' . preg_replace( '/[^\w \-]/', '', explode( ',', $font['font-family'] )[0] ) . '", sans-serif'; }
			}
		}
	}
	if ( ! $vars ) { return ''; }
	$st = '';
	$pp = '';
	foreach ( $vars as $k => $v ) { $st .= '--st-' . $k . ':' . $v . ';'; $pp .= '--pp-' . $k . ':' . $v . ';'; }
	return ':root{' . $st . '}.pp:is(#pp,*),.st:is(#pp,*),.st-page:is(#pp,*){' . $pp . '}';
}
