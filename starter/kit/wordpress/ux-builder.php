<?php
/**
 * The design as elements: [pp_product_top] and [pp_product_details].
 * In Flatsome they appear in UX Builder under "Shop", so banners, rows and other sections can go above, between and below them.
 */
defined( 'ABSPATH' ) || exit;

function pp_element_options() {
	return array(
		'gallery'    => array( '' => 'From the design', 'stage' => 'Stage, to the edge of the screen', 'mosaic' => 'Mosaic', 'thumbs' => 'Thumbnails', 'stack' => 'One below the other' ),
		'side'       => array( '' => 'From the design', 'right' => 'Right', 'left' => 'Left' ),
		'buy'        => array( '' => 'From the design', 'plain' => 'Plain', 'card' => 'Framed', 'tint' => 'Soft color' ),
		'facts'      => array( '' => 'From the design', 'list' => 'List', 'row' => 'Row' ),
		'story'      => array( '' => 'From the design', 'tint' => 'Soft color', 'plain' => 'Plain', 'strong' => 'Dark' ),
		'details'    => array( '' => 'From the design', 'index' => 'Headings left, text right', 'accordion' => 'Closed, one tap to open', 'open' => 'All open' ),
		'highlights' => array( '' => 'From the design', '1' => 'Show', '0' => 'Move into the details' ),
		'related'    => array( '' => 'From the design', '1' => 'Show', '0' => 'Hide' ),
	);
}

function pp_element( $half, $atts ) {
	if ( ! function_exists( 'WC' ) ) {
		return '';
	}
	global $product, $post;
	$old_product = $product;
	$old_post    = $post;
	$item        = is_a( $product, 'WC_Product' ) ? $product : wc_get_product( get_the_ID() );
	if ( ! $item ) {
		// Inside the builder there is no product yet: show the newest one.
		if ( ! current_user_can( 'edit_products' ) ) {
			return '';
		}
		$newest = wc_get_products( array( 'limit' => 1, 'status' => 'publish' ) );
		if ( ! $newest ) {
			return '';
		}
		$item = $newest[0];
	}
	$over = array();
	foreach ( pp_element_options() as $key => $values ) {
		if ( isset( $atts[ $key ] ) && '' !== $atts[ $key ] && isset( $values[ $atts[ $key ] ] ) ) {
			$over[ $key ] = in_array( $key, array( 'highlights', 'related' ), true ) ? '1' === (string) $atts[ $key ] : $atts[ $key ];
		}
	}
	$product = $item;
	$post    = get_post( $item->get_id() ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	setup_postdata( $post );
	pp_assets();
	ob_start();
	'top' === $half ? pp_render_top( $item, $over ) : pp_render_details( $item, $over );
	$html    = ob_get_clean();
	$product = $old_product;
	$post    = $old_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	if ( $post ) {
		setup_postdata( $post );
	}
	return $html;
}
add_shortcode( 'pp_product_top', function ( $atts ) { return pp_element( 'top', (array) $atts ); } );
add_shortcode( 'pp_product_details', function ( $atts ) { return pp_element( 'details', (array) $atts ); } );

add_action(
	'ux_builder_setup',
	function () {
		if ( ! function_exists( 'add_ux_builder_shortcode' ) ) {
			return;
		}
		$pick = function ( $keys ) {
			$out   = array();
			$names = array( 'gallery' => 'Photos', 'side' => 'Buying column', 'buy' => 'Ground of the buying column', 'facts' => 'Shipping and returns', 'story' => 'Ground of the reasons', 'details' => 'Details', 'highlights' => 'Highlights', 'related' => 'Related products' );
			foreach ( $keys as $k ) {
				$out[ $k ] = array( 'type' => 'select', 'heading' => $names[ $k ], 'default' => '', 'options' => pp_element_options()[ $k ] );
			}
			return $out;
		};
		add_ux_builder_shortcode( 'pp_product_top', array( 'name' => 'Product page: photos and buying', 'category' => 'Shop', 'priority' => 1, 'options' => $pick( array( 'gallery', 'side', 'buy', 'facts', 'story', 'highlights' ) ) ) );
		add_ux_builder_shortcode( 'pp_product_details', array( 'name' => 'Product page: details and reviews', 'category' => 'Shop', 'priority' => 1, 'options' => $pick( array( 'details', 'highlights', 'related' ) ) ) );
	}
);
