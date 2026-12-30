<?php
/**
 * Plugin Name: Store Design
 * Description: Home, footer, information pages and product page in one design. Starts hidden: visitors keep the old store until you choose "Live".
 * Version: 1.0.0
 * Requires Plugins: woocommerce
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Text Domain: pp-product-page
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/global.php';
require_once __DIR__ . '/render.php';
require_once __DIR__ . '/ux-builder.php';
require_once __DIR__ . '/store.php';
require_once __DIR__ . '/setup.php';
require_once __DIR__ . '/private.php';

function pp_design() {
	static $design = null, $with = null, $merged = null;
	if ( null === $design ) {
		$design = json_decode( file_get_contents( __DIR__ . '/design.json' ), true );
	}
	$set = get_option( 'st_set', array() );
	if ( null === $merged || $with !== $set ) {
		$with   = $set;
		$merged = st_merge( $design );
	}
	return $merged;
}

function pp_word( $key ) {
	$words = pp_design()['words'];
	return $words[ $key ] ?? '';
}

/** Is the new design shown for this request? Preview is for people who manage the shop only. */
function pp_is_on() {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return false;
	}
	if ( isset( $_GET['pp_preview'] ) && current_user_can( 'manage_woocommerce' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return '0' !== $_GET['pp_preview']; // phpcs:ignore WordPress.Security.NonceVerification
	}
	$mode = get_option( 'pp_mode', 'preview' );
	if ( 'live' === $mode ) {
		return true;
	}
	return 'some' === $mode && in_array( get_queried_object_id(), array_map( 'absint', explode( ',', (string) get_option( 'pp_products', '' ) ) ), true );
}

add_filter(
	'template_include',
	function ( $template ) {
		return pp_is_on() ? __DIR__ . '/template.php' : $template;
	},
	99
);

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( pp_is_on() || ( function_exists( 'is_product' ) && is_product() && 'builder' === get_option( 'pp_mode' ) ) ) {
			pp_assets();
		}
	},
	99
);

function pp_assets() {
		$v = pp_design()['build'] ?? '1';
		wp_enqueue_style( 'st-store', plugins_url( 'store.css', __FILE__ ), array(), $v );
		wp_enqueue_script( 'st-tone', plugins_url( 'tone.js', __FILE__ ), array(), $v, true );
		wp_enqueue_style( 'pp-page', plugins_url( 'page.css', __FILE__ ), array(), $v );
		static $said = false;
		if ( ! $said && st_global_css() ) { $said = true; wp_add_inline_style( 'pp-page', st_global_css() ); }
		wp_enqueue_script( 'pp-page', plugins_url( 'page.js', __FILE__ ), array( 'st-tone' ), $v, true );
		wp_enqueue_script( 'pp-woo', plugins_url( 'woo.js', __FILE__ ), array( 'jquery', 'pp-page' ), $v, true );
}

/** "Buy now" uses WooCommerce's own add-to-cart and then opens the checkout. */
add_filter(
	'woocommerce_add_to_cart_redirect',
	function ( $url ) {
		return empty( $_REQUEST['pp_buy_now'] ) ? $url : wc_get_checkout_url(); // phpcs:ignore WordPress.Security.NonceVerification
	},
	99
);
add_action(
	'woocommerce_after_add_to_cart_button',
	function () {
		global $product;
		if ( empty( $GLOBALS['pp_buying'] ) || ! $product || ! $product->is_type( array( 'simple', 'variable' ) ) || '' === pp_word( 'buyNow' ) ) {
			return;
		}
		if ( $product->is_type( 'simple' ) ) {
			echo '<input type="hidden" name="add-to-cart" value="' . esc_attr( $product->get_id() ) . '">';
		}
		echo '<button type="submit" name="pp_buy_now" value="1" class="pp-btn is-line" data-pp-buynow>' . esc_html( pp_word( 'buyNow' ) ) . '</button>';
	}
);

/** Takes out a table of contents (its heading and the list that repeats the headings below) and wrappers without a purpose. A product page needs no index. */
function pp_tidy( $html ) {
	$key  = function ( $t ) { return trim( preg_replace( '/[^a-z0-9]+/', ' ', strtolower( html_entity_decode( wp_strip_all_tags( $t ), ENT_QUOTES, 'UTF-8' ) ) ) ); };
	$html = preg_replace( '#<(h[1-6]|p|div|summary)\b[^>]*>(?:\s|<(?:strong|b|span|em)\b[^>]*>)*(?:table of contents|contents|on this page):?(?:\s|</(?:strong|b|span|em)>)*</\1>#i', '', (string) $html );
	preg_match_all( '#<h[1-6][^>]*>(.*?)</h[1-6]>#is', $html, $m );
	$heads = array_map( $key, $m[1] );
	for ( $i = 0; $i < 2; $i++ ) {
		$html = preg_replace_callback(
			'#<(ul|ol)\b[^>]*>((?:(?!<(?:ul|ol)\b).)*?)</\1>#is',
			function ( $x ) use ( $key, $heads ) {
				preg_match_all( '#<li\b[^>]*>(.*?)</li>#is', $x[2], $li );
				$n     = count( $li[1] );
				$links = count( preg_grep( '#^\s*<a\b[^>]*href="[^"]*\#[^"]*"[^>]*>.*</a>\s*$#is', $li[1] ) );
				$hits  = count( array_filter( $li[1], function ( $t ) use ( $key, $heads ) { foreach ( $heads as $h ) { if ( '' !== $key( $t ) && false !== strpos( " $h ", ' ' . $key( $t ) . ' ' ) ) { return true; } } return false; } ) );
				return $n >= 3 && ( $links === $n || ( $n >= 4 && $hits >= $n * 0.6 ) ) ? '' : $x[0];
			},
			$html
		);
	}
	return preg_match( '/<div[^>]*class="[^"]*\b(?:row|col|columns|elementor|wp-block-columns)/i', $html ) ? $html : preg_replace( '#</?(?:div|section|article|nav)\b[^>]*>#i', '', $html );
}

/** Splits a description into introduction, highlights (first list) and titled parts. */
function pp_parts( $html ) {
	$html = pp_tidy( $html );
	$out = array( 'intro' => trim( $html ), 'high' => null, 'parts' => array() );
	if ( ! preg_match( '/<h[23]\b/i', $html ) || preg_match( '/<(div|section|article|figure)\b/i', strstr( $html, '<h', true ) ?: '' ) ) {
		return $out;
	}
	$pieces       = preg_split( '/(?=<h[23]\b)/i', $html );
	$out['intro'] = trim( preg_match( '/^<h[23]\b/i', $pieces[0] ) ? '' : array_shift( $pieces ) );
	foreach ( $pieces as $piece ) {
		if ( ! preg_match( '/^<h([23])[^>]*>(.*?)<\/h\1>(.*)$/is', $piece, $m ) ) {
			continue;
		}
		$title = trim( wp_strip_all_tags( $m[2] ) );
		$body  = trim( $m[3] );
		if ( '' === $title || '' === trim( wp_strip_all_tags( $body, true ) ) && false === stripos( $body, '<img' ) ) {
			continue;
		}
		if ( null === $out['high'] && ! $out['parts'] && preg_match( '/^<ul[^>]*>.*<\/ul>$/is', $body ) && substr_count( strtolower( $body ), '<li' ) >= 3 && substr_count( strtolower( $body ), '<li' ) <= 6 ) {
			$out['high'] = array( 'title' => $title, 'html' => $body );
		} else {
			$out['parts'][] = array( 'title' => $title, 'html' => $body );
		}
	}
	return $out;
}

function pp_is_size_guide( $title ) {
	foreach ( pp_design()['sizeGuideHeadings'] as $word ) {
		if ( false !== stripos( $title, $word ) ) {
			return true;
		}
	}
	return false;
}

function pp_icon( $name ) {
	$file = __DIR__ . '/icons/' . sanitize_file_name( $name ) . '.svg';
	return is_readable( $file ) ? preg_replace( array( '/<!--.*?-->/s', '/<svg/' ), array( '', '<svg aria-hidden="true"' ), file_get_contents( $file ) ) : '';
}
