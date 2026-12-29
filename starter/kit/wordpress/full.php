<?php
/** Page template: header, content to the edge of the screen, footer. */
defined( 'ABSPATH' ) || exit;
if ( function_exists( 'wp_is_block_theme' ) && wp_is_block_theme() ) {
	$pp_header = do_blocks( '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' );
	?><!DOCTYPE html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo( 'charset' ); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?><div class="wp-site-blocks"><?php echo $pp_header; // phpcs:ignore WordPress.Security.EscapeOutput ?><main>
	<?php
	while ( have_posts() ) { the_post(); echo do_shortcode( get_the_content() ); } // phpcs:ignore WordPress.Security.EscapeOutput
	echo '</main></div>';
	wp_footer();
	echo '</body></html>';
	return;
}
get_header();
while ( have_posts() ) {
	the_post();
	echo do_shortcode( get_the_content() ); // phpcs:ignore WordPress.Security.EscapeOutput
}
get_footer();
