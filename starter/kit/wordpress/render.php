<?php
/** The two halves of the product page. Used by the full template and by the UX Builder elements. */
defined( 'ABSPATH' ) || exit;

/** Everything both halves need to know about one product. */
function pp_data( $product, $over ) {
	$d       = pp_design();
	$layout  = array_merge( $d['layout'], $over );
	$title   = pp_short( $product->get_name() );
	$images  = array_values( array_unique( array_filter( array_merge( array( $product->get_image_id() ), $product->get_gallery_image_ids() ) ) ) );
	$desc    = pp_parts( apply_filters( 'the_content', $product->get_description() ) ); // phpcs:ignore WordPress.NamingConventions
	$short   = trim( (string) apply_filters( 'woocommerce_short_description', $product->get_short_description() ) );
	$same    = function ( $a, $b ) { $n = function ( $x ) { return preg_replace( '/\W+/u', '', strtolower( wp_strip_all_tags( html_entity_decode( $x ) ) ) ); }; return $n( $a ) === $n( $b ); };
	$hook    = $short && ! $same( $short, $title ) ? $short : '';
	$lead    = '';
	$words   = str_word_count( wp_strip_all_tags( $desc['intro'] ) );
	if ( $words && $words <= 110 ) { // A short introduction: the first paragraph sells next to the price, the rest opens the story.
		$paras = preg_match_all( '/<p\b[^>]*>.*?<\/p>/is', $desc['intro'], $m ) ? $m[0] : array( $desc['intro'] );
		if ( ! $hook ) {
			$hook = array_shift( $paras );
		}
		$lead          = implode( '', $paras );
		$desc['intro'] = '';
	}
	// Name, choices, shipping and returns stand on the page already. What only repeats them is left out.
	$said = array();
	$know = array( 'name' => $title, 'options' => array_map( 'wc_attribute_label', array_keys( $product->get_attributes() ) ), 'service' => ! empty( $d['facts'] ) );
	$hook = pp_fresh( $hook, $know, $said );
	$lead = pp_fresh( $lead, $know, $said );
	if ( ! $hook && $lead ) {
		$all  = preg_match_all( '#<(p|ul|ol)\b.*?</\1>#is', $lead, $m ) ? $m[0] : array( $lead );
		$hook = array_shift( $all );
		$lead = implode( '', $all );
	}
	if ( str_word_count( wp_strip_all_tags( $lead ) ) < 8 ) { $hook .= $lead; $lead = ''; }
	$guide = null;
	foreach ( $desc['parts'] as $part ) {
		if ( ! $guide && pp_is_size_guide( $part['title'] ) ) {
			$guide = $part;
		}
	}
	$guide     = $guide ? $guide : pp_size_chart( $product );
	$has_specs = (bool) array_filter( $desc['parts'], function ( $p ) { return false !== stripos( $p['title'], 'specification' ); } );
	$terms     = wc_get_product_terms( $product->get_id(), 'product_cat', array( 'orderby' => 'parent', 'order' => 'DESC' ) );
	$photo_alt = function ( $id, $n ) use ( $title ) { $alt = trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ); return $alt ? $alt : $title . ( $n ? ', photo ' . ( $n + 1 ) : '' ); };
	return compact( 'd', 'layout', 'title', 'images', 'desc', 'hook', 'lead', 'guide', 'has_specs', 'terms', 'photo_alt' );
}

/** Why a sentence says nothing new next to the name, the choices and the facts row. The same rules as src/lib/fresh.mjs. */
function pp_repeats( $sentence, $know, $said ) {
	$flat  = function ( $t ) { return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( str_replace( '<', ' <', (string) $t ) ), ENT_QUOTES, 'UTF-8' ) ) ); };
	$small = explode( ' ', 'a an the and or for from in of on at by to with is are it its this that our your new shop buy online' );
	$bag   = function ( $t ) use ( $flat, $small ) { return array_values( array_diff( array_filter( preg_split( '/[^a-z0-9]+/', preg_replace( '/[’\']s\b/u', 's', strtolower( $flat( $t ) ) ) ), 'strlen' ), $small ) ); };
	$s     = preg_replace( '/^[\s•–-]+/u', '', $flat( $sentence ) );
	$words = $bag( $s );
	if ( ! $words ) { return 'empty'; }
	if ( isset( $said[ pp_same_key( $s ) ] ) ) { return 'said before'; }
	$d     = pp_design();
	$title = array_unique( $bag( $know['name'] ) );
	$known = array_merge( $bag( $d['name'] ), $bag( $d['contact']['address'] . ' ' . ( $d['shipsFrom'] ?? '' ) ) );
	$rest  = array_diff( $words, $title, $known );
	if ( count( $title ) > 1 && count( array_intersect( $title, $words ) ) >= count( $title ) * 0.8 && count( $rest ) <= 1 && ! preg_grep( '/\d/', $rest ) ) { return 'the name again'; }
	$one = function ( $t ) { return preg_replace( '/s$/', '', preg_replace( '/^colour$/', 'color', strtolower( trim( $t ) ) ) ); };
	if ( preg_match( '/^([A-Za-z ]{2,24}):/', $s, $m ) && in_array( $one( $m[1] ), array_map( $one, $know['options'] ), true ) ) { return 'the choices again'; }
	if ( $know['service'] && count( $words ) <= 32 && preg_match( '/\bfree\b.{0,25}\bshipping\b|\b(?:handling|transit|delivery)\b.{0,30}\bbusiness days|\b\d+[- ]days?\b.{0,25}\b(?:returns?|exchanges?)\b|\breturns?\b.{0,40}\b\d+ days\b|\breturn shipping\b|\brestocking fee\b/i', $s ) ) { return 'shipping or returns again'; }
	return ! preg_match( '/\d/', $s ) && preg_match( '/^(?:please )?(?:check|choose|select|review|see)\b.*\b(?:on this page|before (?:you )?order(?:ing)?)\b/i', $s ) ? 'nothing about the product' : '';
}
function pp_same_key( $t ) { return trim( preg_replace( '/[^a-z0-9]+/', ' ', strtolower( html_entity_decode( wp_strip_all_tags( (string) $t ), ENT_QUOTES, 'UTF-8' ) ) ) ); }

/** The same HTML without the paragraphs, list items and sentences that repeat what the page already shows. */
function pp_fresh( $html, $know, &$said ) {
	$html = trim( (string) $html );
	if ( '' === $html ) { return ''; }
	$html = preg_match( '/<(?:p|li)\b/i', $html ) ? $html : '<p>' . $html . '</p>';
	$html = preg_replace_callback(
		'#<(p|li)\b([^>]*)>((?:(?!</?(?:p|li|ul|ol)\b).)*)</\1>#is',
		function ( $m ) use ( $know, &$said ) {
			$text = trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( str_replace( '<', ' <', $m[3] ) ), ENT_QUOTES, 'UTF-8' ) ) );
			$all  = array_filter( preg_split( '/(?<=[.!?])\s+(?=[A-Z0-9])/u', $text ), 'strlen' );
			$keep = array_filter( $all, function ( $s ) use ( $know, $said ) { return '' === pp_repeats( $s, $know, $said ); } );
			if ( ! $keep && false === stripos( $m[3], '<img' ) ) { return ''; }
			foreach ( $keep as $s ) { $said[ pp_same_key( $s ) ] = 1; }
			return count( $keep ) === count( $all ) || preg_match( '/<(?:a|img)\b/i', $m[3] ) ? $m[0] : '<' . $m[1] . $m[2] . '>' . esc_html( implode( ' ', $keep ) ) . '</' . $m[1] . '>';
		},
		$html
	);
	return trim( preg_replace( '#<(ul|ol)\b[^>]*>\s*</\1>#i', '', $html ) );
}

/** One size chart for many products: copy.sizeCharts says which names or categories it belongs to. A chart inside the description comes first. */
function pp_size_chart( $product ) {
	$cats = wp_strip_all_tags( wc_get_product_category_list( $product->get_id() ) );
	foreach ( pp_design()['sizeCharts'] ?? array() as $c ) {
		foreach ( (array) $c['match'] as $word ) {
			if ( preg_match( '/\b' . preg_quote( $word, '/' ) . '/i', $product->get_name() . ' | ' . $cats ) ) {
				return array( 'title' => pp_word( 'sizeGuide' ), 'html' => $c['html'] );
			}
		}
	}
	return null;
}

/** "Store Name Men's Gloves" in the shop of Store Name: the page starts with the part that differs. Product data for Google keeps the full name. */
function pp_short( $title ) {
	$own = pp_design()['name'] . ' ';
	return 0 === stripos( $title, $own ) && mb_strlen( $title ) > mb_strlen( $own ) + 7 ? mb_substr( $title, mb_strlen( $own ) ) : $title;
}

/** "Wool Scarf – 76 x 27 inches" becomes a name and a quieter second line. The heading keeps the full name. */
function pp_title( $title ) {
	if ( preg_match( '/^(.{8,}?)\s+[–—|-]\s+([^–—|]{2,45})$/u', $title, $m ) && preg_match( '/\d|size|pack|set|only/i', $m[2] ) ) {
		return esc_html( $m[1] ) . '<span class="pp-dash"> – </span><span class="pp-sub">' . esc_html( $m[2] ) . '</span>';
	}
	return esc_html( $title );
}

/** Background of a photo: a hex color when it is even, "white", "~" and the average edge color for a busy photo, or "" when unknown. Worked out once and stored with the photo. */
function pp_tone( $id ) {
	$known = get_post_meta( $id, '_pp_tone_1', true );
	if ( is_string( $known ) && '' !== $known ) {
		return 'none' === $known ? '' : $known;
	}
	$file = get_attached_file( $id );
	$size = image_get_intermediate_size( $id, 'medium' );
	if ( $file && $size ) {
		$file = path_join( dirname( $file ), $size['file'] );
	}
	$tone = 'none';
	$img  = $file && function_exists( 'imagecreatefromstring' ) && is_readable( $file ) && filesize( $file ) < 3000000 ? @imagecreatefromstring( file_get_contents( $file ) ) : false; // phpcs:ignore
	if ( $img ) {
		$s = imagecreatetruecolor( 40, 40 );
		imagealphablending( $s, false );
		imagecopyresampled( $s, $img, 0, 0, 0, 0, 40, 40, imagesx( $img ), imagesy( $img ) );
		$at = array();
		for ( $i = 1; $i < 39; $i++ ) {
			foreach ( array_merge( array( array( $i, 1 ) ), $i < 30 ? array( array( 1, $i ), array( 38, $i ) ) : array() ) as $xy ) {
				$at[] = array_values( imagecolorsforindex( $s, imagecolorat( $s, $xy[0], $xy[1] ) ) );
			}
		}
		$mean = array_map( function ( $k ) use ( $at ) { return array_sum( array_column( $at, $k ) ) / count( $at ); }, array( 0, 1, 2, 3 ) );
		$off  = 0;
		foreach ( $at as $c ) {
			$off += ( $c[0] - $mean[0] ) ** 2 + ( $c[1] - $mean[1] ) ** 2 + ( $c[2] - $mean[2] ) ** 2;
		}
		if ( $mean[3] < 2 ) {
			$even = sqrt( $off / count( $at ) / 3 ) <= 13;
			$tone = $even && min( $mean[0], $mean[1], $mean[2] ) > 246 ? 'white' : ( $even ? '' : '~' ) . sprintf( '#%02x%02x%02x', round( $mean[0] ), round( $mean[1] ), round( $mean[2] ) );
		}
	}
	update_post_meta( $id, '_pp_tone_1', $tone );
	return 'none' === $tone ? '' : $tone;
}

/** The price of one piece when the name says it is a pack. */
function pp_each( $product, $title ) {
	if ( $product->is_type( 'simple' ) && $product->get_price() && preg_match( '/\b(\d{1,3})[\s-]?pack\b/i', $title, $m ) && $m[1] > 1 ) {
		return sprintf( '%s each', wp_strip_all_tags( wc_price( wc_get_price_to_display( $product ) / $m[1] ) ) );
	}
	return '';
}

function pp_open( $layout, $half, $title, $images ) {
	$tone = $images ? pp_tone( $images[0] ) : '';
	$rgb  = $tone && '#' === $tone[0] ? sscanf( $tone, '#%02x%02x%02x' ) : null;
	if ( $rgb && 0.2126 * ( $rgb[0] / 255 ) ** 2.2 + 0.7152 * ( $rgb[1] / 255 ) ** 2.2 + 0.0722 * ( $rgb[2] / 255 ) ** 2.2 <= 0.5 ) {
		$rgb = null; // Too dark to put text on.
	}
	printf( '<div class="pp pp-half-%s" data-name="%s" %s data-gallery="%s" data-buy="%s" data-details="%s" data-side="%s" data-facts="%s" data-story="%s" data-choose="%s">', esc_attr( $half ), esc_attr( $title ), $rgb ? 'data-tint style="--pp-tint:' . esc_attr( $tone ) . '"' : '', esc_attr( $layout['gallery'] ), esc_attr( $layout['buy'] ), esc_attr( $layout['details'] ), esc_attr( $layout['side'] ?? 'right' ), esc_attr( $layout['facts'] ?? 'list' ), esc_attr( $layout['story'] ?? 'tint' ), esc_attr__( 'Choose an option first:', 'pp-product-page' ) );
}

/** Photos, buying column, highlights, size guide and phone bar. */
function pp_render_top( $product, $over = array() ) {
	extract( pp_data( $product, $over ) ); // phpcs:ignore WordPress.PHP.DontExtract
	$GLOBALS['pp_buying'] = true;
	$data                 = WC()->structured_data ? wp_list_pluck( (array) WC()->structured_data->get_data(), '@type' ) : array( 'Product' );
	if ( ! array_intersect( array( 'Product', 'ProductGroup' ), $data ) ) {
		WC()->structured_data->generate_product_data( $product );
	}
	pp_open( $layout, 'top', $title, $images );
	?>
	<div class="pp-in">
		<div class="pp-top">
			<div class="pp-gallery">
				<div class="pp-photos" tabindex="0" role="group" aria-label="<?php echo esc_attr( $title ); ?>">
				<?php foreach ( $images as $n => $id ) : ?>
					<?php $tone = pp_tone( $id ); ?><figure class="pp-photo<?php echo 'white' === $tone ? ' is-white' : ( $tone ? ( '~' === $tone[0] ? ' is-busy' : ' is-flat' ) : '' ); ?>" data-tone="<?php echo esc_attr( $tone ); ?>"<?php echo $tone && 'white' !== $tone ? ' style="--pp-tone:' . esc_attr( ltrim( $tone, '~' ) ) . '"' : ''; ?> data-key="<?php echo esc_attr( preg_replace( '/-scaled(?=\.\w+$)/', '', wp_basename( (string) wp_get_attachment_url( $id ) ) ) ); ?>"><?php echo wp_get_attachment_image( $id, 'full', false, array( 'alt' => $photo_alt( $id, $n ), 'sizes' => '(min-width: 62rem) ' . ( in_array( $layout['gallery'], array( 'mosaic', 'stage' ), true ) && $n ? '30vw' : '60vw' ) . ', 92vw', 'loading' => $n ? 'lazy' : 'eager', 'fetchpriority' => $n ? 'auto' : 'high', 'class' => 'pp-img' ) ); ?></figure>
				<?php endforeach; ?>
				<?php if ( ! $images ) : ?><div class="pp-photo"><span class="pp-none"><?php echo esc_html( pp_word( 'noPhoto' ) ); ?></span></div><?php endif; ?>
				</div>
				<?php if ( count( $images ) > 1 ) : ?>
					<span class="pp-count" data-pp-count aria-hidden="true">1 / <?php echo count( $images ); ?></span>
					<?php if ( 'thumbs' === $layout['gallery'] ) : ?><ul class="pp-thumbs"><?php foreach ( $images as $n => $id ) : ?><li><button type="button" data-pp-thumb aria-label="<?php echo esc_attr( sprintf( 'Photo %d of %d', $n + 1, count( $images ) ) ); ?>"><?php echo wp_get_attachment_image( $id, 'woocommerce_gallery_thumbnail', false, array( 'alt' => '', 'loading' => 'lazy' ) ); ?></button></li><?php endforeach; ?></ul><?php endif; ?>
				<?php endif; ?>
			</div>
			<div class="pp-buy">
				<nav class="pp-crumbs" aria-label="Breadcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'pp-product-page' ); ?></a>
					<?php if ( $terms ) : ?><span aria-hidden="true">/</span> <a href="<?php echo esc_url( get_term_link( $terms[0] ) ); ?>"><?php echo esc_html( $terms[0]->name ); ?></a><?php endif; ?></nav>
				<h1 class="pp-title<?php echo mb_strlen( $title ) > 60 ? ' is-long' : ''; ?>"><?php echo pp_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput ?></h1>
				<?php if ( $product->get_review_count() > 0 && wc_review_ratings_enabled() ) : ?>
					<p class="pp-rating"><a href="#reviews"><?php echo esc_html( sprintf( '%s out of 5, %d %s', wc_format_decimal( $product->get_average_rating(), 1 ), $product->get_review_count(), 1 === $product->get_review_count() ? 'review' : 'reviews' ) ); ?></a></p>
				<?php endif; ?>
				<p class="pp-price price" data-pp-price><?php echo $product->get_price_html(); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php if ( pp_each( $product, $title ) ) : ?><p class="pp-unit"><?php echo esc_html( pp_each( $product, $title ) ); ?></p><?php endif; ?>
				<?php if ( $hook ) : ?><div class="pp-hook"><?php echo wp_kses_post( $hook ); ?></div><?php endif; ?>
				<div class="pp-form" data-pp-woo>
					<?php if ( $guide ) : ?><p><button type="button" class="pp-guide-link" data-pp-guide><?php echo esc_html( pp_word( 'sizeGuide' ) ); ?></button></p><?php endif; ?>
					<?php woocommerce_template_single_add_to_cart(); ?>
					<p class="pp-note" role="status" data-pp-note></p>
				</div>
				<?php if ( $d['facts'] ) : ?><ul class="pp-facts"><?php foreach ( $d['facts'] as $f ) : ?><li><?php echo pp_icon( $f['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput ?><div><b><?php echo empty( $f['href'] ) ? esc_html( $f['text'] ) : '<a href="' . esc_url( $f['href'] ) . '">' . esc_html( $f['text'] ) . '</a>'; ?></b><?php if ( ! empty( $f['detail'] ) ) : ?><span><?php echo esc_html( $f['detail'] ); ?></span><?php endif; ?></div></li><?php endforeach; ?></ul><?php endif; ?>
				<?php if ( $d['paymentFiles'] ) : ?><ul class="pp-pay" aria-label="<?php esc_attr_e( 'Accepted payment methods', 'pp-product-page' ); ?>"><?php foreach ( $d['paymentFiles'] as $name => $file ) : ?><li><img src="<?php echo esc_url( plugins_url( 'payments/' . $file, __FILE__ ) ); ?>" alt="<?php echo esc_attr( $name ); ?>" width="38" height="24"></li><?php endforeach; ?></ul><?php endif; ?>
			</div>
		</div>
	</div>

	<?php
	$high = $layout['highlights'] ? $desc['high'] : null;
	if ( $high || $lead ) :
		?>
		<section class="pp-high<?php echo $high ? ( preg_match( '/^(key |main |product )?(features|highlights|details)$/i', $high['title'] ) ? ' is-quiet' : '' ) : ' is-alone'; ?>"><div class="pp-in"><div><?php if ( $high ) : ?><h2><?php echo esc_html( $high['title'] ); ?></h2><?php endif; ?><?php if ( $lead ) : ?><div class="pp-lead<?php echo mb_strlen( wp_strip_all_tags( $lead ) ) > 170 ? ' is-text' : ''; ?>"><?php echo wp_kses_post( $lead ); ?></div><?php endif; ?></div><?php echo $high ? wp_kses_post( $high['html'] ) : ''; ?></div></section>
	<?php endif; ?>

	<?php if ( $guide ) : ?><dialog class="pp-dialog" data-pp-dialog aria-label="<?php echo esc_attr( $guide['title'] ); ?>"><header><h2><?php echo esc_html( $guide['title'] ); ?></h2><button type="button" class="pp-close" data-pp-close aria-label="<?php echo esc_attr( pp_word( 'close' ) ); ?>">&times;</button></header><div class="pp-scroll"><?php echo wp_kses_post( $guide['html'] ); ?></div></dialog><?php endif; ?>
	<?php if ( $product->is_purchasable() && $product->is_in_stock() ) : ?><div class="pp-bar" data-pp-bar hidden><div class="pp-in"><p><span><?php echo esc_html( $title ); ?></span><b data-pp-bar-price><?php echo wp_strip_all_tags( $product->is_on_sale() && ! $product->is_type( 'variable' ) ? wc_price( wc_get_price_to_display( $product ) ) : $product->get_price_html() ); // phpcs:ignore WordPress.Security.EscapeOutput ?></b></p><button type="button" class="pp-btn"><?php echo esc_html( pp_word( 'add' ) ); ?></button></div></div><?php endif; ?>

	</div>
	<?php
	$GLOBALS['pp_buying'] = false;
}

/** Description parts, specifications, reviews and related products. */
function pp_render_details( $product, $over = array() ) {
	extract( pp_data( $product, $over ) ); // phpcs:ignore WordPress.PHP.DontExtract
	if ( $desc['high'] && ! $layout['highlights'] ) {
		array_unshift( $desc['parts'], $desc['high'] );
	}
	pp_open( $layout, 'details', $title, $images );
	?>
	<?php
	if ( $desc['intro'] ) {
		array_unshift( $desc['parts'], array( 'title' => pp_word( 'details' ), 'html' => $desc['intro'] ) );
	}
	// Only the choices again is no specification.
	$more = $product->has_dimensions() || $product->has_weight() || array_filter( $product->get_attributes(), function ( $a ) use ( $product ) { return is_object( $a ) && $a->get_visible() && ! ( $product->is_type( 'variable' ) && $a->get_variation() ); } );
	if ( ! $has_specs && $more && ( $product->has_attributes() || $product->has_dimensions() || $product->has_weight() ) ) {
		ob_start();
		wc_display_product_attributes( $product );
		$table = trim( ob_get_clean() );
		if ( $table ) {
			$desc['parts'][] = array( 'title' => __( 'Specifications', 'pp-product-page' ), 'html' => $table );
		}
	}
	// Tabs that other plugins add keep working.
	foreach ( apply_filters( 'woocommerce_product_tabs', array() ) as $key => $tab ) { // phpcs:ignore WordPress.NamingConventions
		if ( in_array( $key, array( 'description', 'additional_information', 'reviews' ), true ) || empty( $tab['callback'] ) ) {
			continue;
		}
		ob_start();
		call_user_func( $tab['callback'], $key, $tab );
		$desc['parts'][] = array( 'title' => wp_strip_all_tags( $tab['title'] ), 'html' => ob_get_clean(), 'raw' => true );
	}
	if ( $desc['parts'] ) :
		?>
		<section class="pp-more"><div class="pp-in">
		<?php foreach ( $desc['parts'] as $n => $part ) : ?>
			<details class="pp-part"<?php echo 'accordion' !== $layout['details'] && 'index' !== $layout['details'] || 0 === $n ? ' open' : ''; ?>><summary><h2><?php echo esc_html( $part['title'] ); ?></h2></summary><div class="pp-text"><?php echo empty( $part['raw'] ) ? wp_kses_post( $part['html'] ) : $part['html']; // phpcs:ignore WordPress.Security.EscapeOutput ?></div></details>
		<?php endforeach; ?>
		</div></section>
	<?php endif; ?>
	<div class="pp-in">
		<?php if ( comments_open() || $product->get_review_count() > 0 ) : ?><section class="pp-block pp-reviews" id="pp-reviews"><?php comments_template(); ?></section><?php endif; ?>
		<?php
		$near = $layout['related'] ? array_filter( array_map( 'wc_get_product', wc_get_related_products( $product->get_id(), 4 ) ), function ( $p ) { return $p && $p->is_visible(); } ) : array();
		if ( count( $near ) >= 2 ) :
			?>
			<section class="pp-block"><h2><?php echo esc_html( pp_word( 'related' ) ); ?></h2><ul class="pp-cards"><?php foreach ( $near as $p ) : ?><li><a href="<?php echo esc_url( $p->get_permalink() ); ?>"><?php echo $p->get_image( 'woocommerce_single', array( 'loading' => 'lazy', 'sizes' => '(min-width: 62rem) 21vw, 45vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?><b><?php echo esc_html( pp_short( $p->get_name() ) ); ?></b><span><?php echo $p->get_price_html(); // phpcs:ignore WordPress.Security.EscapeOutput ?></span></a></li><?php endforeach; ?></ul></section>
		<?php endif; ?>
	</div>

	</div>
	<?php
}
