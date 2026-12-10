var localeCode = $('html').attr('lang');

$(window).resize(function() {

    let navbar = $('.navbar__top').height(),
        breadCrumb = $('.breadcrumb').height();

    if ($('.page-header-bg').length && $('.breadcrumb').length) {
        $('.page-header-bg').css('margin-top', '-' + (navbar + breadCrumb + 24) + 'px');
        $('.page-header-bg').css('padding-top', (navbar + breadCrumb + 24) + 'px');
    }
});

$(document).ready(function() {

    $(document).on('click', '.show-review', function(e) {
        e.preventDefault();

        if ($(this).prev().hasClass('hidden')) {
            $('.description').addClass('hidden');
            $('.inner-block').removeClass('active');
            $('.show-review').html(__('Читать весь отзыв'));
        } else {
            $(this).html(__('Скрыть'));
        }

        $(this).prev().toggleClass('hidden');
        $(this).closest('.inner-block').toggleClass('active');
        if ($(this).prev().hasClass('hidden')) {
            $(this).html(__('Читать весь отзыв'));
        } else {
            $(this).html(__('Скрыть'));
        }
    })

    let navbar = $('.navbar__top').height(),
        breadCrumb = $('.breadcrumb').height();

    if ($('.page-header-bg').length && $('.breadcrumb').length) {
        $('.page-header-bg').css('margin-top', '-' + (navbar + breadCrumb + 24) + 'px');
        $('.page-header-bg').css('padding-top', (navbar + breadCrumb + 24) + 'px');
    }

    $(document).on('click', '.btn-burger', function(e) {
        $('.navbar__menu').toggleClass('active');
        $('body').toggleClass('menu-opened');
        $('.navbar__menu-overlay').toggleClass('active');
    })

    $(document).on('click', '.change-lang', function(e) {
        $('.navbar__lang-drpdown').toggleClass('active');
        $(this).find('svg').toggleClass('rotate-180');
    })



    $(document).on('click', 'a[href^="#"]', function(event) {
        event.preventDefault();

        if ($(this).attr('href') != '#') {
            $('html, body').animate({
                scrollTop: $($.attr(this, 'href')).offset().top
            }, 500);
        }

    });

    $(document).on('click', '.btn-catalog', function(e) {
        $('.navbar__catalog').toggleClass('active');
        $('.navbar__catalog-overlay').toggleClass('active');
    })
    $(document).on('click', '.navbar__catalog-overlay a', function(e) {
        e.preventDefault();
        $('.navbar__catalog').removeClass('active');
        $('.navbar__catalog-overlay').removeClass('active');
    })

    $(document).on('click', '.navbar__menu-overlay a', function(e) {
        e.preventDefault();
        $('.navbar__menu').removeClass('active');
        $('.navbar__menu-overlay').removeClass('active');
        $('body').removeClass('menu-opened');
    })

    $(document).on('click', '.homepage-products__show-more button', function(e) {
        e.preventDefault();
        let parent = $(this).parent().prev();
        if (parent.find('.homepage-products-hidden').hasClass('show')) {
            $(this).html(__('Показать еще'));
        } else {
            $(this).html(__('Скрыть'));
        }
        parent.find('.homepage-products-hidden').toggleClass('show');
    })

    $('table').wrap(function() {
        return '<div class="table-responsive" />';
    })

    $('#supsystic-table-2').DataTable();

    $(document).on('click', '.menu-categories-show', function(e) {
        e.preventDefault();
        $(this).toggleClass('active');
        $(this).parent().next('.menu-categories-hidden').toggleClass('active');
    })

    $(document).on('click', '.menu-show-list', function(e) {
        e.preventDefault();
        $(this).next().toggleClass('active');
        $(this).parent().next('.menu-categories-hidden').toggleClass('active');
    })

    $(document).on('click', '.brone-header-show-products', function(e) {
        e.preventDefault();
        $(this).toggleClass('active');
        $('.brone-header-products').toggleClass('active');
    })

    $(document).on('submit', '#vote-form', function(e) {
        var valid = true,
            el = '';
        $('.required').each(function() {
            if (!$(this).val()) {
                $(this).addClass('not-valid');
                if (!el) {
                    el = $(this);
                    $('html, body').animate({
                        scrollTop: $(this).offset().top - 50
                    }, 500);
                }
                valid = false;
            } else {
                $(this).removeClass('not-valid');
            }
        })

        if (!valid) {
            e.preventDefault();
        }
    })

    $(document).on('click', '.show-contact-us', function() {
        $('body').addClass('modal-open');
        $('#contact-us').addClass('active');
        $('.contact-us-overlay').addClass('active');
    })

    $(document).on('click', '.contact-us-close', function() {
        $('body').removeClass('modal-open');
        $('#contact-us').removeClass('active');
        $('.contact-us-overlay').removeClass('active');
    })
})

function __(str) {
    if (typeof locale != "undefined" && locale != null) {
        $.each(locale, function(i, item) {
            if (i === str) {
                str = item;
            }
        })
    }
    return str;
}

function loader(e) {
    if (e == true) {
        var layer = '<div class="loader"><div class="sk-spinner sk-spinner-circle"><div class="sk-circle1 sk-circle"></div><div class="sk-circle2 sk-circle"></div><div class="sk-circle3 sk-circle"></div><div class="sk-circle4 sk-circle"></div><div class="sk-circle5 sk-circle"></div><div class="sk-circle6 sk-circle"></div><div class="sk-circle7 sk-circle"></div><div class="sk-circle8 sk-circle"></div><div class="sk-circle9 sk-circle"></div><div class="sk-circle10 sk-circle"></div><div class="sk-circle11 sk-circle"></div><div class="sk-circle12 sk-circle"></div></div></div>';
        $('body').append(layer);
    } else {
        $('.loader').remove();
    }
}

function viewport() {
    var e = window,
        a = 'inner';
    if (!('innerWidth' in window)) {
        a = 'client';
        e = document.documentElement || document.body;
    }
    return { width: e[a + 'Width'], height: e[a + 'Height'] };
}


/* Scroll to top */
$(window).scroll(function() { if ($(this).scrollTop() > 50) { $('.scrolltop:hidden').stop(true, true).fadeIn(); } else { $('.scrolltop').stop(true, true).fadeOut(); } });
$(function() { $(".scroll").click(function() { $("html,body").animate({ scrollTop: $(".thetop").offset().top }, "1000"); return false }) })

$(function() {

    /**
     * Set cookie
     *
     * @param string name
     * @param string value
     * @param int days
     * @param string path
     * @see http://www.quirksmode.org/js/cookies.html
     */
    function createCookie(name, value, days, path) {
        if (days) {
            var date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            var expires = "; expires=" + date.toGMTString();
        } else var expires = "";
        document.cookie = name + "=" + value + expires + "; path=" + path;
    }

    /**
     * Read cookie
     * @param string name
     * @returns {*}
     * @see http://www.quirksmode.org/js/cookies.html
     */
    function readCookie(name) {
        var nameEQ = name + "=";
        var ca = document.cookie.split(';');
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i];
            while (c.charAt(0) == ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    }

    var cookieMessage = document.getElementById('cookie-message');
    if (cookieMessage == null) {
        return;
    }
    var cookie = readCookie('seen-cookie-message');
    if (cookie != null && cookie == 'yes') {
        cookieMessage.style.display = 'none';
    } else {
        cookieMessage.style.display = 'block';
    }

    // Set/update cookie
    var cookieExpiry = cookieMessage.getAttribute('data-cookie-expiry');
    if (cookieExpiry == null) {
        cookieExpiry = 30;
    }
    var cookiePath = cookieMessage.getAttribute('data-cookie-path');
    if (cookiePath == null) {
        cookiePath = "/";
    }
    createCookie('seen-cookie-message', 'yes', cookieExpiry, cookiePath);

});