<?php
/** Home page sections and footer as elements: [st_hero] [st_facts] [st_categories] [st_products] [st_story] [st_faq] [st_footer]. Text comes from design.json and can be changed in UX Builder. */
defined( 'ABSPATH' ) || exit;

/** Is the new store design shown to this visitor? */
function st_is_on() {
	return 'live' === get_option( 'pp_mode' ) || ( current_user_can( 'manage_woocommerce' ) && ( isset( $_GET['pp_preview'] ) || is_preview() ) ); // phpcs:ignore WordPress.Security.NonceVerification
}

function st_photo( $id, $sizes, $eager = false, $alt = null ) {
	if ( ! $id ) {
		return '<span class="st-photo"></span>';
	}
	$tone = pp_tone( $id );
	$args = array( 'sizes' => $sizes, 'loading' => $eager ? 'eager' : 'lazy' );
	if ( $eager ) {
		$args['fetchpriority'] = 'high';
	}
	if ( null !== $alt ) {
		$args['alt'] = $alt;
	}
	return '<span class="st-photo' . ( 'white' === $tone ? ' is-white' : '' ) . '" data-tone="' . esc_attr( $tone ) . '"' . ( $tone && 'white' !== $tone ? ' style="--pp-tone:' . esc_attr( ltrim( $tone, '~' ) ) . '"' : '' ) . '>' . wp_get_attachment_image( $id, 'full', false, $args ) . '</span>';
}

function st_product( $slug ) {
	if ( is_numeric( $slug ) ) { $p = wc_get_product( absint( $slug ) ); return $p ? $p : null; } // UX Builder saves numbers
	$post = $slug ? get_page_by_path( $slug, OBJECT, 'product' ) : null;
	return $post ? wc_get_product( $post->ID ) : null;
}

/** Categories with products, the largest or the newest first. Those named in $first lead. A new category appears here without any work. */
function st_category_terms( $first = array(), $limit = 4, $by = 'count' ) {
	$out = array();
	foreach ( $first as $slug ) {
		$t = get_term_by( is_numeric( $slug ) ? 'term_id' : 'slug', $slug, 'product_cat' );
		if ( $t ) { $out[ $t->term_id ] = $t; }
	}
	$terms = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => true, 'parent' => 0, 'orderby' => $by, 'order' => 'DESC', 'exclude' => array_merge( array_keys( $out ), array( (int) get_option( 'default_product_cat' ) ) ) ) );
	foreach ( is_array( $terms ) ? $terms : array() as $t ) {
		if ( count( $out ) >= $limit ) { break; }
		$out[ $t->term_id ] = $t;
	}
	return array_slice( array_values( $out ), 0, max( $limit, count( $first ) ) );
}
/** Search fields for UX Builder: choose products and categories by name. They save the number of the product or category. */
function st_find( $what, $many = true ) {
	return array( 'multiple' => $many, 'placeholder' => 'Search by name', ( 'product' === $what ? 'postSelect' : 'termSelect' ) => 'product' === $what ? array( 'post_type' => array( 'product' ) ) : array( 'post_type' => 'product_cat', 'taxonomies' => 'product_cat' ) );
}
/** Products for a row: the chosen ones first, then filled up by the rule. Hidden, sold out and deleted ones drop out by themselves. */
function st_pick_products( $slugs, $source, $category, $count ) {
	$out = array();
	foreach ( array_filter( array_map( 'st_product', array_filter( array_map( 'trim', explode( ',', (string) $slugs ) ) ) ) ) as $p ) {
		if ( 'publish' === $p->get_status() && 'hidden' !== $p->get_catalog_visibility() && $p->is_in_stock() ) { $out[ $p->get_id() ] = $p; }
	}
	if ( 'chosen' === $source && count( $out ) >= 4 ) { return array_values( $out ); }
	$q = array( 'limit' => $count + count( $out ), 'status' => 'publish', 'visibility' => 'catalog', 'stock_status' => 'instock', 'orderby' => 'date', 'order' => 'DESC' );
	$term = $category ? get_term_by( is_numeric( $category ) ? 'term_id' : 'slug', $category, 'product_cat' ) : null;
	if ( $term ) { $q['category'] = array( $term->slug ); }
	if ( 'popular' === $source ) { $q['orderby'] = 'popularity'; }
	if ( 'featured' === $source ) { $q['featured'] = true; }
	if ( 'sale' === $source ) { $q['include'] = wc_get_product_ids_on_sale() ? wc_get_product_ids_on_sale() : array( 0 ); }
	foreach ( wc_get_products( $q ) as $p ) {
		if ( count( $out ) >= $count ) { break; }
		$out[ $p->get_id() ] = $out[ $p->get_id() ] ?? $p;
	}
	return array_values( $out );
}

/** The short name from the design, otherwise the name in the store. */
function st_category_name( $term ) {
	$names = array_column( pp_design()['categories'], 'name', 'slug' );
	return ! empty( $names[ $term->slug ] ) ? $names[ $term->slug ] : $term->name;
}

function st_fact_items() {
	$out = '';
	foreach ( pp_design()['facts'] as $f ) {
		$out .= '<li>' . pp_icon( $f['icon'] ) . '<div><b><a href="' . esc_url( home_url( $f['href'] ) ) . '">' . esc_html( $f['text'] ) . '</a></b>' . ( $f['detail'] ? '<span>' . esc_html( $f['detail'] ) . '</span>' : '' ) . '</div></li>';
	}
	return $out;
}

function st_wrap( $class, $html ) {
	pp_assets();
	return '<div class="st ' . esc_attr( $class ) . '">' . $html . '</div>';
}
function st_url( $link ) {
	return esc_url( preg_match( '#^https?:|^mailto:|^tel:#', $link ) ? $link : home_url( $link ) );
}

/** Lists in one text field: one item per line, its parts separated by " | ". UX Builder may save line breaks as <br>, and quotes as signs. */
function st_items( $text ) {
	$text = preg_replace( '#<br\s*/?>\s*|</p>\s*<p>|\s*\|\|\s*#i', "\n", (string) $text );
	$text = html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES, 'UTF-8' );
	$out  = array();
	foreach ( preg_split( '/[\r\n]+/', $text ) as $line ) {
		if ( '' !== trim( $line ) ) { $out[] = array_map( 'trim', explode( '|', trim( $line ) ) ); }
	}
	return $out;
}
function st_join( $rows ) {
	return implode( ' || ', array_map( function ( $r ) { return implode( ' | ', array_map( function ( $x ) { return str_replace( '|', '/', (string) $x ); }, $r ) ); }, $rows ) );
}
/** Everything an element shows, written into the page, so that UX Builder opens with the real words in its fields. */
function st_tag( $tag, $atts ) {
	$out = '';
	foreach ( $atts as $k => $v ) {
		if ( in_array( $k, array( 'products', 'product', 'slugs', 'category' ), true ) && $v ) {
			$v = implode( ',', array_filter( array_map( function ( $x ) use ( $k ) {
				if ( in_array( $k, array( 'slugs', 'category' ), true ) ) { $t = get_term_by( is_numeric( $x ) ? 'term_id' : 'slug', $x, 'product_cat' ); return $t ? $t->term_id : 0; }
				$p = st_product( $x );
				return $p ? $p->get_id() : 0;
			}, array_map( 'trim', explode( ',', (string) $v ) ) ) ) );
		}
		if ( '' !== (string) $v ) { $out .= ' ' . $k . '="' . strtr( (string) $v, array( '"' => '&quot;', '[' => '&#91;', ']' => '&#93;', '<' => '&lt;', '>' => '&gt;', "\r" => '', "\n" => ' || ' ) ) . '"'; }
	}
	return '[' . $tag . $out . ']';
}

function st_elements() {
	$d = pp_design();
	return array(
		'st_hero'       => array(
			'name'    => 'First screen',
			'options' => array( 'style' => array( 'select', $d['hero']['style'], array( 'stage' => 'Text and one photo', 'cover' => 'Photo behind a text panel', 'row' => 'Text above three photos', 'editorial' => 'Very large heading above a wide photo', 'mosaic' => 'Text beside four photos' ) ), 'heading' => array( 'textfield', $d['hero']['heading'] ), 'text' => array( 'textarea', $d['hero']['text'] ), 'label' => array( 'textfield', $d['hero']['label'] ), 'link' => array( 'textfield', $d['hero']['link'] ), 'products' => array( 'select', implode( ',', $d['hero']['products'] ), null, 'Photos in the first screen, strongest first', st_find( 'product' ) ), 'image' => array( 'image', '' ) ),
			'render'  => function ( $a ) {
				$items = array_values( array_filter( array_map( 'st_product', array_map( 'trim', explode( ',', $a['products'] ) ) ) ) );
				$seen  = function ( $p ) { return (bool) $p->get_image_id(); };
				$items = array_values( array_filter( $items, $seen ) );
				if ( ! $items ) {
					$items = array_values( array_filter( st_pick_products( '', 'popular', '', 24 ), $seen ) );
				}
				$html = '<div><h1>' . esc_html( $a['heading'] ) . '</h1>' . ( $a['text'] ? '<p>' . esc_html( $a['text'] ) . '</p>' : '' ) . ( $a['label'] && $a['link'] ? '<a class="st-btn" href="' . st_url( $a['link'] ) . '">' . esc_html( $a['label'] ) . '</a>' : '' ) . '</div>';
				if ( in_array( $a['style'], array( 'row', 'mosaic' ), true ) ) {
					$row = '';
					foreach ( array_slice( $items, 0, 'row' === $a['style'] ? 3 : 4 ) as $p ) {
						$row .= '<a href="' . esc_url( $p->get_permalink() ) . '" aria-label="' . esc_attr( $p->get_name() ) . '">' . st_photo( $p->get_image_id(), '34vw', true, $p->get_name() ) . '</a>';
					}
					$html .= '<div class="' . ( 'row' === $a['style'] ? 'st-hero-row' : 'st-hero-four' ) . '">' . $row . '</div>';
				} elseif ( ! $a['image'] && ! empty( pp_design()['hero']['asset'] ) ) {
					$html .= '<picture class="st-photo is-made"><source media="(max-width: 47.99rem)" srcset="' . esc_url( plugins_url( 'st-hero-phone.webp', __FILE__ ) ) . '"><img src="' . esc_url( plugins_url( pp_design()['hero']['asset'], __FILE__ ) ) . '" alt="' . esc_attr( pp_design()['hero']['assetAlt'] ) . '" width="2400" height="1200" fetchpriority="high"></picture>';
				} else {
					$id    = $a['image'] ? absint( $a['image'] ) : ( $items ? $items[0]->get_image_id() : 0 );
					$html .= st_photo( $id, '(min-width: 62rem) 55vw, 100vw', true, $a['image'] || ! $items ? null : $items[0]->get_name() );
				}
				return st_wrap( '', '<div class="st-hero is-' . esc_attr( $a['style'] ) . '">' . $html . '</div>' );
			},
		),
		'st_facts'      => array( 'name' => 'Shipping, returns, contact (text: Theme Options, Store design)', 'options' => array(), 'render' => function () { $li = st_fact_items(); return $li ? st_wrap( 'st-facts', '<div class="st-in"><ul>' . $li . '</ul></div>' ) : ''; } ),
		'st_categories' => array(
			'name'    => 'Categories',
			'options' => array( 'style' => array( 'select', $d['styles']['categories'], array( 'tiles' => 'Upright photos', 'index' => 'Large names', 'banner' => 'Wide photos' ) ), 'heading' => array( 'textfield', pp_word( 'categories' ) ), 'slugs' => array( 'select', implode( ',', array_column( $d['categories'], 'slug' ) ), null, 'These come first. Others with products follow by themselves', st_find( 'category' ) ), 'count' => array( 'textfield', '8', null, 'How many at most. A new category with a product appears by itself' ) ),
			'render'  => function ( $a ) {
				$names = array_column( pp_design()['categories'], 'name', 'slug' );
				$li    = '';
				$n     = 0;
				$used  = array(); // Every category gets its own photo, even when products sit in more than one category.
				foreach ( st_category_terms( array_filter( array_map( 'trim', explode( ',', $a['slugs'] ) ) ), max( 2, absint( $a['count'] ) ), 'term_id' ) as $term ) {
					$slug  = $term->slug;
					$photo = get_term_meta( $term->term_id, 'thumbnail_id', true );
					if ( ! $photo || in_array( (int) $photo, $used, true ) ) {
						foreach ( wc_get_products( array( 'limit' => 12, 'status' => 'publish', 'category' => array( $slug ) ) ) as $p ) {
							$photo = $photo ? $photo : $p->get_image_id();
							if ( $p->get_image_id() && ! in_array( (int) $p->get_image_id(), $used, true ) ) { $photo = $p->get_image_id(); break; }
						}
					}
					$used[] = (int) $photo;
					$li .= '<li><a href="' . esc_url( get_term_link( $term ) ) . '">' . st_photo( $photo, '(min-width: 48rem) 50vw, 90vw', false, '' ) . '<b>' . esc_html( ! empty( $names[ $slug ] ) ? $names[ $slug ] : $term->name ) . '</b></a></li>';
					$n++;
				}
				return $n > 1 ? st_wrap( 'st-cats is-' . $a['style'], '<div class="st-in"><div class="st-head"><h2>' . esc_html( $a['heading'] ) . '</h2></div><ul style="--n:' . ( $n < 5 ? $n : ( $n < 7 ? 3 : 4 ) ) . '">' . $li . '</ul></div>' ) : '';
			},
		),
		'st_products'   => array(
			'name'    => 'Products',
			'options' => array( 'style' => array( 'select', $d['styles']['products'], array( 'grid' => 'Even grid', 'feature' => 'One large, others small', 'rail' => 'Swipe sideways' ) ), 'card' => array( 'select', $d['styles']['card'], array( 'plain' => 'Plain', 'framed' => 'Framed', 'overlay' => 'Name on the photo' ) ), 'heading' => array( 'textfield', pp_word( 'products' ) ), 'source' => array( 'select', $d['featured'] ? 'chosen' : 'new', array( 'new' => 'Newest first: new products appear by themselves', 'popular' => 'Best sellers', 'sale' => 'On sale', 'featured' => 'Marked with the star in the product list', 'chosen' => 'Only the products chosen below' ) ), 'category' => array( 'select', '', null, 'Only from this category. Empty: the whole shop', st_find( 'category', false ) ), 'products' => array( 'select', implode( ',', $d['featured'] ), null, 'These come first', st_find( 'product' ) ), 'count' => array( 'textfield', 'feature' === $d['styles']['products'] ? '5' : '8' ) ),
			'render'  => function ( $a ) {
				$items = st_pick_products( $a['products'], $a['source'], $a['category'], max( 2, absint( $a['count'] ) ) );
				$li = '';
				foreach ( $items as $p ) {
					$li .= st_card( $p );
				}
				return $li ? st_wrap( 'st-goods is-' . $a['style'] . ' is-' . $a['card'], '<div class="st-in"><div class="st-head"><h2>' . esc_html( $a['heading'] ) . '</h2><a href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html( pp_word( 'all' ) ) . '</a></div><ul>' . $li . '</ul></div>' ) : '';
			},
		),
		'st_story'      => array(
			'name'    => 'Photo and text',
			'options' => array( 'number' => array( 'textfield', '1' ), 'heading' => array( 'textfield', '' ), 'text' => array( 'textarea', '' ), 'points' => array( 'textarea', '' ), 'label' => array( 'textfield', '' ), 'link' => array( 'textfield', '' ), 'product' => array( 'select', '', null, 'The photo of this product is shown', st_find( 'product', false ) ), 'image' => array( 'image', '' ), 'side' => array( 'select', '', array( '' => 'Take turns', 'left' => 'Left', 'right' => 'Right' ) ), 'strong' => array( 'select', '', array( '' => 'As designed', 'yes' => 'On the accent color', 'no' => 'Plain' ) ) ),
			'render'  => function ( $a ) {
				$n    = max( 1, absint( $a['number'] ) );
				$base = pp_design()['stories'][ $n - 1 ] ?? array( 'heading' => '', 'text' => '', 'points' => array(), 'product' => '', 'label' => '', 'link' => '' );
				foreach ( array( 'heading', 'text', 'label', 'link', 'product' ) as $k ) {
					$base[ $k ] = '' !== $a[ $k ] ? $a[ $k ] : $base[ $k ];
				}
				$points = '' !== $a['points'] ? array_filter( array_map( 'trim', preg_split( '/[\r\n|]+/', $a['points'] ) ) ) : $base['points'];
				if ( ! $base['heading'] ) {
					return '';
				}
				$p    = st_product( $base['product'] );
				$id   = $a['image'] ? absint( $a['image'] ) : ( $p ? $p->get_image_id() : 0 );
				$html = '<div><h2>' . esc_html( $base['heading'] ) . '</h2>' . ( $base['text'] ? '<p>' . esc_html( $base['text'] ) . '</p>' : '' ) . ( $points ? '<ul><li>' . implode( '</li><li>', array_map( 'esc_html', $points ) ) . '</li></ul>' : '' ) . ( $base['label'] && $base['link'] ? '<p><a href="' . st_url( $base['link'] ) . '">' . esc_html( $base['label'] ) . '</a></p>' : '' ) . '</div>';
				$right = 'right' === $a['side'] || ( '' === $a['side'] && 0 === $n % 2 );
				return st_wrap( '', '<div class="st-story' . ( $right ? ' is-right' : '' ) . ( 'yes' === $a['strong'] || ( '' === $a['strong'] && ! empty( $base['strong'] ) ) ? ' is-strong' : ( pp_design()['styles']['inset'] ? ' is-inset' : '' ) ) . '">' . ( $id ? st_photo( $id, '(min-width: 48rem) 50vw, 100vw' ) : '' ) . $html . '</div>' );
			},
		),
		'st_look'       => array(
			'name'    => 'Photos with captions',
			'options' => array( 'items' => array( 'textarea', st_join( array_map( function ( $l ) { return array( $l['slug'], $l['caption'] ); }, $d['lookbook'] ) ), null, 'One per line: product-address | caption' ) ),
			'render'  => function ( $a ) {
				$li = '';
				foreach ( st_items( $a['items'] ) as $l ) {
					$p = st_product( $l[0] );
					if ( $p && $p->get_image_id() ) {
						$li .= '<li><a href="' . esc_url( $p->get_permalink() ) . '">' . st_photo( $p->get_image_id(), '(min-width: 48rem) 40vw, 92vw', false, $p->get_name() ) . '<p>' . esc_html( $l[1] ?? '' ) . '</p></a></li>';
					}
				}
				return $li ? st_wrap( 'st-look', '<div class="st-in"><ul>' . $li . '</ul></div>' ) : '';
			},
		),
		'st_colors'     => array(
			'name'    => 'Shop by color',
			'options' => array( 'heading' => array( 'textfield', $d['colorsHeading'] ), 'items' => array( 'textarea', st_join( array_map( function ( $c ) { return array( $c['name'], $c['hex'], $c['href'], $c['slug'] ?? '' ); }, $d['colorLinks'] ) ), null, 'One per line: name | #color | link | product-address for the photo' ) ),
			'render'  => function ( $a ) {
				$li     = '';
				$rows   = st_items( $a['items'] );
				$photos = array_map( function ( $r ) { $p = st_product( $r[3] ?? '' ); return $p ? $p->get_image_id() : 0; }, $rows );
				$full   = $rows && count( array_filter( $photos ) ) === count( $rows );
				foreach ( $rows as $i => $r ) {
					$hex = sanitize_hex_color( $r[1] ?? '' );
					$li .= $full
						? '<li><a href="' . st_url( $r[2] ?? '/' ) . '">' . st_photo( $photos[ $i ], '(min-width: 62rem) 16vw, 45vw', false, '' ) . '<b><i class="st-dot" style="background:' . esc_attr( $hex ) . '"></i>' . esc_html( $r[0] ) . '</b></a></li>'
						: '<li><a href="' . st_url( $r[2] ?? '/' ) . '" style="--c:' . esc_attr( $hex ) . '"><span>' . esc_html( $r[0] ) . '</span></a></li>';
				}
				$head = $a['heading'] ? '<div class="st-head"><h2>' . esc_html( $a['heading'] ) . '</h2></div>' : '';
				if ( ! $li ) { return ''; }
				return $full ? st_wrap( 'st-cats is-colors', '<div class="st-in">' . $head . '<ul style="--n:' . min( 6, count( $rows ) ) . '">' . $li . '</ul></div>' ) : st_wrap( 'st-colors', ( $head ? '<div class="st-in" style="padding-bottom:0">' . $head . '</div>' : '' ) . '<ul>' . $li . '</ul>' );
			},
		),
		'st_values'     => array(
			'name'    => 'Three facts',
			'options' => array( 'items' => array( 'textarea', st_join( array_map( function ( $v ) { return array( $v['title'], $v['body'] ); }, $d['valuesList'] ) ), null, 'One per line: heading | text' ) ),
			'render'  => function ( $a ) {
				$li = '';
				foreach ( st_items( $a['items'] ) as $i => $r ) {
					$li .= '<li>' . ( pp_design()['valuesList'][ $i ]['svg'] ?? '' ) . '<h3>' . esc_html( $r[0] ) . '</h3><p>' . esc_html( $r[1] ?? '' ) . '</p></li>';
				}
				return $li ? st_wrap( 'st-values', '<div class="st-in"><ul>' . $li . '</ul></div>' ) : '';
			},
		),
		'st_faq'        => array(
			'name'    => 'Questions',
			'options' => array( 'heading' => array( 'textfield', pp_word( 'questions' ) ), 'items' => array( 'textarea', st_join( array_map( function ( $f ) { return array( $f['q'], $f['a'] ); }, $d['faq'] ) ), null, 'One per line: question | answer' ) ),
			'render'  => function ( $a ) {
				$out = '';
				foreach ( st_items( $a['items'] ) as $f ) {
					$out .= '<details><summary>' . esc_html( $f[0] ) . '</summary><p>' . esc_html( $f[1] ?? '' ) . '</p></details>';
				}
				return $out ? st_wrap( 'st-faq', '<div class="st-in"><h2>' . esc_html( $a['heading'] ) . '</h2><div>' . $out . '</div></div>' ) : '';
			},
		),
		'st_footer'     => array(
			'name'    => 'Footer (phone, address, hours: Theme Options, Store design)',
			'options' => array( 'links' => array( 'textarea', st_join( array_merge( ...array_map( function ( $col ) { return array_merge( array( array( '# ' . $col[0] ) ), $col[1] ); }, $d['footer']['links'] ) ) ), null, 'One per line: # heading of a column, then label | link. The line @categories | 5 lists the five largest categories by itself' ) ),
			'render'  => function ( $a ) {
				$d   = pp_design();
				$f   = $d['footer'];
				$nav = '';
				$f['links'] = array();
				foreach ( st_items( $a['links'] ) as $l ) {
					if ( '@categories' === $l[0] && $f['links'] ) {
						foreach ( st_category_terms( array_column( $d['categories'], 'slug' ), max( 1, absint( $l[1] ?? 5 ) ) ) as $term ) { $f['links'][ count( $f['links'] ) - 1 ][1][] = array( st_category_name( $term ), get_term_link( $term ) ); }
						continue;
					}
					if ( '#' === $l[0][0] ) { $f['links'][] = array( trim( $l[0], '# ' ), array() ); } elseif ( $f['links'] ) { $f['links'][ count( $f['links'] ) - 1 ][1][] = array( $l[0], $l[1] ?? '/' ); }
				}
				foreach ( $f['links'] as $col ) {
					$li = '';
					foreach ( $col[1] as $l ) {
						$li .= '<li><a href="' . st_url( $l[1] ) . '">' . esc_html( $l[0] ) . '</a></li>';
					}
					$nav .= '<nav aria-label="' . esc_attr( $col[0] ) . '"><h3>' . esc_html( $col[0] ) . '</h3><ul>' . $li . '</ul></nav>';
				}
				$pay = '';
				foreach ( $d['paymentFiles'] as $name => $file ) {
					$pay .= '<li><img src="' . esc_url( plugins_url( 'payments/' . $file, __FILE__ ) ) . '" alt="' . esc_attr( $name ) . '" width="38" height="24" loading="lazy"></li>';
				}
				return st_wrap( 'st-foot' . ( $f['light'] ? ' is-light' : '' ) . ' is-' . sanitize_html_class( $f['style'] ?? 'plain' ), '<div class="st-in" style="--n:' . count( $f['links'] ) . '">' . ( empty( $f['ask'] ) ? '' : '<div class="st-ask"><b>' . esc_html( pp_word( 'ask' ) ) . '</b><span>' . wp_kses_post( $f['ask'] ) . '</span></div>' ) . '<div><p class="st-name">' . esc_html( $d['name'] ) . '</p>' . ( empty( $f['about'] ) ? '' : '<p class="st-about">' . esc_html( $f['about'] ) . '</p>' ) . '<address>' . wp_kses_post( $f['address'] ) . '</address></div>' . $nav . '<div class="st-foot-end"><span>© ' . esc_html( gmdate( 'Y' ) . ' ' . $f['owner'] ) . '</span><ul class="st-pay">' . $pay . '</ul></div></div>' );
			},
		),
	);
}

function st_card( $p ) {
	$title = explode( '<span class="pp-dash">', pp_title( pp_short( $p->get_name() ) ), 2 );
	$sub   = isset( $title[1] ) ? wp_strip_all_tags( explode( '<span class="pp-sub">', $title[1] )[1] ) : '';
	return '<li><a href="' . esc_url( $p->get_permalink() ) . '">' . str_replace( '</span>', ( $p->is_in_stock() ? '' : '<span class="st-tag">' . esc_html( pp_word( 'out' ) ) . '</span>' ) . '</span>', st_photo( $p->get_image_id(), '(min-width: 48rem) 24vw, 48vw', false, '' ) ) . '<span class="st-text"><b>' . $title[0] . '</b>' . ( $sub ? '<small>' . esc_html( $sub ) . '</small>' : '' ) . '<span class="st-price">' . $p->get_price_html() . '</span></span></a></li>';
}

add_action(
	'init',
	function () {
		if ( ! function_exists( 'WC' ) ) {
			return;
		}
		foreach ( st_elements() as $tag => $el ) {
			add_shortcode(
				$tag,
				function ( $atts ) use ( $el, $tag ) {
					$defaults = array_map( function ( $o ) { return $o[1]; }, $el['options'] );
					return call_user_func( $el['render'], shortcode_atts( $defaults, (array) $atts, $tag ) );
				}
			);
		}
	}
);

add_action(
	'ux_builder_setup',
	function () {
		if ( ! function_exists( 'add_ux_builder_shortcode' ) ) {
			return;
		}
		foreach ( st_elements() as $tag => $el ) {
			$options = array();
			foreach ( $el['options'] as $k => $o ) {
				$options[ $k ] = array( 'type' => $o[0], 'heading' => ucfirst( $k ), 'default' => $o[1] );
				if ( ! empty( $o[3] ) ) {
					$options[ $k ]['description'] = $o[3];
				}
				if ( ! empty( $o[2] ) ) {
					$options[ $k ]['options'] = $o[2];
				}
				if ( ! empty( $o[4] ) ) {
					$options[ $k ]['config'] = $o[4];
				}
			}
			add_ux_builder_shortcode( $tag, array( 'name' => 'Store design: ' . $el['name'], 'category' => 'Store design', 'priority' => 1, 'options' => $options ) );
		}
	}
);

/* A page template without a title or sidebar, for the home page in any theme. */
add_filter( 'theme_page_templates', function ( $t ) { $t['st-full.php'] = 'Store design: full width'; return $t; } );
add_filter(
	'template_include',
	function ( $template ) {
		return is_page() && 'st-full.php' === get_page_template_slug( get_queried_object_id() ) ? __DIR__ . '/full.php' : $template;
	},
	98
);
add_filter( 'body_class', function ( $c ) { if ( is_page() && ( 'st-full.php' === get_page_template_slug( get_queried_object_id() ) || (int) ( get_option( 'st_made', array() )['_home'] ?? 0 ) === get_queried_object_id() ) ) { $c[] = 'st-full'; } return $c; } );
add_action(
	'wp_enqueue_scripts',
	function () {
		if ( st_is_on() || is_page( array_column( pp_design()['pages'], 'slug' ) ) ) {
			pp_assets();
		}
	},
	100
);

/* Search descriptions, only when no SEO plugin does it. */
add_action(
	'wp_head',
	function () {
		if ( ! st_is_on() || defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' ) || defined( 'THE_SEO_FRAMEWORK_VERSION' ) ) {
			return;
		}
		$d    = pp_design();
		$text = '';
		if ( is_product() ) {
			$p    = wc_get_product( get_queried_object_id() );
			$text = $p->get_short_description() ? $p->get_short_description() : $p->get_description();
			$text = strlen( wp_strip_all_tags( $text ) ) < 50 ? $p->get_name() . '. ' . $text : $text;
		} elseif ( is_product_category() ) {
			$t    = get_queried_object();
			$text = $t->description ? $t->description : ( $d['categoryIntros'][ $t->slug ] ?? '' );
		} elseif ( is_front_page() || is_shop() ) {
			$text = $d['description'];
		} elseif ( is_page() ) {
			$text = (string) get_post_meta( get_the_ID(), '_st_desc', true );
			$text = $text ? $text : ( get_post()->post_excerpt ? get_post()->post_excerpt : get_post()->post_content );
		}
		$text = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( strip_shortcodes( str_replace( '<', ' <', $text ) ) ) ) );
		foreach ( array_merge( array_column( $d['facts'], 'text' ), array( $d['description'] ) ) as $more ) {
			if ( $text && strlen( $text ) < 90 ) {
				$text = rtrim( $text, '. ' ) . '. ' . $more . '.';
			}
		}
		if ( $text ) {
			echo '<meta name="description" content="' . esc_attr( mb_strlen( $text ) > 160 ? preg_replace( '/\s+\S*$/u', '', mb_substr( $text, 0, 158 ) ) . '…' : $text ) . '">' . "\n";
		}
	},
	2
);
/* Introductions of categories that have no text of their own. */
add_action(
	'woocommerce_archive_description',
	function () {
		$t = is_product_category() ? get_queried_object() : null;
		if ( $t && ! $t->description && st_is_on() && ! empty( pp_design()['categoryIntros'][ $t->slug ] ) ) {
			echo '<div class="term-description"><p>' . esc_html( pp_design()['categoryIntros'][ $t->slug ] ) . '</p></div>';
		}
	},
	9
);

/* Flatsome prints no heading on pages, shop and categories. Every page needs one. */
function st_heading( $text ) {
	return '<h1 class="st-title">' . esc_html( $text ) . '</h1>';
}
add_filter(
	'the_content',
	function ( $html ) {
		$here = is_page() && in_the_loop() && is_main_query() && st_is_on() && 'flatsome' === get_template() && ! get_theme_mod( 'default_title', 0 );
		return $here && in_array( get_the_ID(), array_map( 'intval', (array) get_option( 'st_made', array() ) ), true ) && in_array( (string) get_page_template_slug(), array( '', 'default' ), true ) && get_the_ID() !== (int) ( get_option( 'st_made', array() )['_home'] ?? 0 ) && false === stripos( $html, '<h1' ) ? st_heading( get_the_title() ) . $html : $html;
	},
	20
);
add_action(
	'woocommerce_archive_description',
	function () {
		if ( st_is_on() && 'flatsome' === get_template() && ! get_theme_mod( 'category_title_style', '' ) && ( is_shop() || is_product_taxonomy() ) ) {
			echo st_heading( woocommerce_page_title( false ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
	},
	5
);

add_filter( 'woocommerce_show_page_title', function ( $show ) { return $show && ! ( st_is_on() && 'flatsome' === get_template() && ! get_theme_mod( 'category_title_style', '' ) ); } ); // never two headings

/* The entry "Shop" in the menu of the design carries the class st-auto. The categories stand under it by themselves: a new one appears as soon as it holds a product. */
add_filter(
	'wp_nav_menu_objects',
	function ( $items ) {
		$out = array();
		foreach ( $items as $item ) {
			$out[] = $item;
			if ( ! in_array( 'st-auto', (array) $item->classes, true ) ) { continue; }
			$terms = st_category_terms( array_column( pp_design()['categories'], 'slug' ), 12 );
			if ( $terms ) { $item->classes[] = 'menu-item-has-children'; }
			foreach ( $terms as $t ) {
				$x                   = wp_setup_nav_menu_item( clone $t );
				$x->ID               = 900000000 + $t->term_id;
				$x->db_id            = $x->ID;
				$x->menu_item_parent = $item->ID;
				$x->title            = st_category_name( $t );
				$x->classes          = array( 'menu-item', 'st-auto-item' );
				$x->current          = is_tax( 'product_cat', $t->term_id );
				$out[]               = $x;
			}
		}
		return $out;
	},
	5
);

/* "Store Name Men's Gloves" in the shop of Store Name: lists start with the part that differs. Product data, feed and cart keep the full name. */
add_filter(
	'the_title',
	function ( $title, $id = 0 ) {
		return ! is_admin() && did_action( 'wp_head' ) && ! doing_action( 'wp_head' ) && ! is_feed() && $id && 'product' === get_post_type( $id ) && st_is_on() ? pp_short( $title ) : $title;
	},
	20,
	2
);

/* Themes without Flatsome's footer block: our footer replaces the theme's own one. */
add_action(
	'wp_footer',
	function () {
		if ( st_is_on() && 'flatsome' !== get_template() && 'off' !== get_option( 'st_footer', 'on' ) ) {
			echo '<div id="st-footer" role="contentinfo">' . do_shortcode( '[st_footer]' ) . '</div><style>body > footer, .site-footer, .wp-site-blocks > footer, .widget-area { display: none !important; }</style>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
	},
	5
);
