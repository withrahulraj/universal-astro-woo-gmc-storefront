<?php
/** Full product page. Loaded only when the new design is on, see pp_is_on(). */
defined( 'ABSPATH' ) || exit;

$pp_block_theme = function_exists( 'wp_is_block_theme' ) && wp_is_block_theme();
if ( $pp_block_theme ) {
	$pp_header = do_blocks( '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' );
	$pp_footer = do_blocks( '<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->' );
	?><!DOCTYPE html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo( 'charset' ); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?><div class="wp-site-blocks"><?php echo $pp_header; // phpcs:ignore WordPress.Security.EscapeOutput ?><main id="primary">
	<?php
} else {
	get_header( 'shop' );
}

while ( have_posts() ) :
	the_post();
	global $product;
	$product = wc_get_product( get_the_ID() );
	echo '<div class="pp-notices">';
	do_action( 'woocommerce_before_single_product' ); // Notices, for example "added to cart".
	echo '</div>';
	if ( post_password_required() ) {
		echo get_the_password_form(); // phpcs:ignore WordPress.Security.EscapeOutput
		continue;
	}
	?>
	<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'pp-product', $product ); ?>>
	<?php
	pp_render_top( $product );
	pp_render_details( $product );
	?>
	</div>
	<?php
	do_action( 'woocommerce_after_single_product' );
endwhile;

if ( $pp_block_theme ) {
	echo '</main>' . $pp_footer . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	wp_footer();
	echo '</body></html>';
} else {
	get_footer( 'shop' );
}
