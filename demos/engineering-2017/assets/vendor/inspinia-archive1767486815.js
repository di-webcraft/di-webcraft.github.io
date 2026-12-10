var locale;
var localeCode = $('html').attr('lang');

$(document).ready(function() {

    $.getJSON((localeCode == 'pl' ? '' : '/' + localeCode) + "/ajax/locale/", function(response) {
        //$.getJSON("/ajax/locale/", function(response) {
        locale = response;
    });

    /*
    $('.masonry').masonry({
    	// options
    	itemSelector: '.col-xs-12'
    });
    */

    /* Submit contact form */
    $(document).on('submit', "#form-contacts", function(e) {
        e.preventDefault();
        submitForm($(this), 'contacts', __('We have received your message and will answer you soon'));
    })

    $(document).on('submit', "#form-action", function(e) {
        e.preventDefault();
        submitForm($(this), 'orders', __('Thank you for registering'));
    })

    $(document).on('click', '.add-comment', function() {
        var id = $(this).data('id');
        $.post('/comments/ajax/commentForm/', { id: id }).done(function(response) {
            $('.add-comment-block').html(response);
        })
    })

    $(document).on('submit', '#comments-form', function(e) {
        e.preventDefault();
        var valid = true;
        var data = $(this).serializeArray();

        var valid = true;
        $.each(data, function(index, el) {
            if (!el.value) {
                valid = false;
            }
        });

        if (valid == false) {
            swal(__('Error!'), __("All fields is required"), "warning");
            return;
        }
        $.post('/comments/ajax/addComment/', data).done(function(response) {
            swal(__('Success'), __("Your comment is awaiting moderation."), "success");
            //location.reload();
        })
    })



    /* MailerLite*/
    $(document).on("submit", '#mailerlite-subscribe', function(e) {
        e.preventDefault();
        var data = $(this).serializeArray();
        var valid = validateForms(data);

        if (valid == false) {
            return;
        }

        if (validateTerms() == false) {
            return;
        }

        loader(true)
        $.post("/ajax/mailerlite/", data, function(response) {
            swal(__('Success'), __("You are now subscribed"), "success");
            loader(false)
        })

    })


    $(document).on("submit", '.email-subscribe', function(e) {
        e.preventDefault();
        var data = $(this).serializeArray();

        if (!$(this).find('input[name=email]').val()) {
            swal(__('Error!'), __("Пожалуйста, введите Email"), "warning");
            return false;
        }

        if ($(this).find('input[name=terms]').length > 0 && !$(this).find('input[name=terms]').is(":checked")) {
            swal(__('Error!'), __("You need to agree to the Privacy Policy and Terms and Conditions."), "warning");
            return false;
        }

        loader(true)
        $.post("/ajax/emailsubscribe/", data, function(response) {
            swal(__('Success'), __("You are now subscribed"), "success");
            loader(false)
        })

    })

    $(document).on("click", '.btn-cookie-close', function(e) {
        $(this).parent().parent().remove();
    })

    $(document).on("click", ".wishlist-delete", function(e) {
        e.preventDefault();
        let id = $(this).data('id');
        $.post('/shop/ajax/deleteFromWishlist/', { id: id }, function(response) {
            $('.wishlist-' + id).remove();
            swal(__('Success'), __("Removed from your wishlist!"), "success");
        })
    })


    $(document).on("click", ".navbar-toggle", function() {
        toggleNavbar()
    })


    $(document).on("click", ".close-menu a", function(e) {
        e.preventDefault();
        closeNavbar()
    })

    /*
    $(document).on("click", ".search-toggle", function(e) {
    	if (viewport().width > 767) {
    		$('.navbar-search').toggle();
    		$(this).toggleClass('btn-times');
    	}

    })

	
    $(document).mouseup(function (e){
    	if (viewport().width > 767) {
    		let div = $(".navbar-search");
    		if (div.is(':visible')) {
    			if (!div.is(e.target) && div.has(e.target).length === 0) {
    				div.toggle();
    				$('.search-toggle').toggleClass('btn-times');
    			}
    		}
    	}
    });*/

    $('.resizeImages').each(function() {
        let self = $(this);
        self.parent().imagesLoaded(function() {
            let pixel_ratio = window.devicePixelRatio,
                file = self.data('image'),
                image_width = self.width(),
                window_width = viewport().width;
            resizeImages(pixel_ratio, file, image_width, window_width);
        })
    })

    $(window).on("load scroll", function() {
        var parallaxElement = $(".parallax-block"),
            parallaxQuantity = parallaxElement.length;

        window.requestAnimationFrame(function() {
            for (var i = 0; i < parallaxQuantity; i++) {
                var currentElement = parallaxElement.eq(i),
                    windowTop = $(window).scrollTop(),
                    elementTop = currentElement.offset().top,
                    elementHeight = currentElement.height(),
                    viewPortHeight = window.innerHeight * 0.5 - elementHeight * 0.5,
                    scrolled = windowTop - elementTop + viewPortHeight;

                var scrolled = (windowTop - elementTop) * 0.3;

                currentElement.css('background-position', "center " + scrolled + "px");
            }
        });
    });

    $(document).on('click', '.account-change-password', function(e) {
        e.preventDefault();
        $('.account-password-block').toggleClass('hidden');
    })

    $(document).on('click', '.account-delete-avatar', function(e) {
        e.preventDefault();
        loader(true);
        $.post('/ajax/deleteAvatar/', {}, function(response) {
            location.reload();
        })
    })

    setInterval(function() {
        if ($('.account-password-block').length != 0 && $('.account-password-block').hasClass('hidden')) {
            $('.account-password-block').find('input').val('');
        }
    }, 500)

})

function resizeImages(pixel_ratio, file, image_width, window_width) {
    $.post('/ajax/resizeImages/', { pixel_ratio: pixel_ratio, file: file, image_width: image_width, window_width: window_width }, function(response) {

    })
}

function resizeSlider() {

    var slider = $('#landing-carousel');
    var sliderHeight = slider.data('height');
    if (viewport().width < 768) sliderHeight = slider.data('mobile-height');
    var winWidth = $(document).width();

    slider.css('max-height', sliderHeight + 'px');
    slider.css('overflow', 'hidden');

    slider.imagesLoaded(function() {
        slider.find('img').each(function() {
            var width = $(this).data('width');
            var height = $(this).data('height');
            var k = width / height;
            var newWidth = sliderHeight * k;
            var newHeight = sliderHeight;

            if (newWidth < winWidth) {
                newWidth = winWidth;
                newHeight = newWidth / k;
            }

            $(this).css('width', newWidth + 'px');
            $(this).css('height', newHeight + 'px');
            $(this).css('max-width', 'none');
            $(this).css('margin-left', '0');
            $(this).css('margin-top', '0');

            if (newHeight > sliderHeight) {
                $(this).css('margin-top', '-' + ((newHeight - sliderHeight) / 2) + 'px')
            }

            if (newWidth > winWidth) {
                $(this).css('margin-left', '-' + ((newWidth - winWidth) / 2) + 'px')
            }
        })
        centeredSliderText();
    })
    centeredSliderText();

}

function submitForm(form, route, msg) {

    var data = form.serializeArray();

    if (validateForms(data) == false) {
        return;
    }
    if (validateTerms() == false) {
        return;
    }

    loader(true);
    $.post('/ajax/' + route + '/', data).done(function(response) {
        if (!response) {
            swal(__('Thank you'), msg, "success");
        } else {
            //window.location.href = "/thanks/";
        }
        loader(false);
    })
}

function validateForms(data) {
    var valid = true;
    $.each(data, function(index, el) {
        var field = $('[name=' + el.name + ']');

        field.removeClass('not-valid');
        if (field.hasClass('required') && !el.value) {
            field.addClass('not-valid');
            swal(__('Error!'), __("Please fill in all required fields"), "warning");
            valid = false;
        }
    });

    return valid;
}

var hash = window.location.hash;
$('#account-tab a[href="' + hash + '"]').tab('show');

function validateTerms() {
    if ($('input[name=terms]').length > 0 && !$('input[name=terms]').is(":checked")) {
        swal(__('Error!'), __("You need to agree to the Privacy Policy and Terms and Conditions."), "warning");
        return false;
    } else {
        return true;
    }
}

function toggleNavbar() {
    $('body').css('overflow', 'hidden');
    $('.navbar-collapse').show()
    $('.navbar-collapse').animate({
        'margin-right': 0
    }, 200, function() {
        $('.close-menu').animate({
            right: 15
        }, 100)
    })
}

function closeNavbar() {
    $('body').css('overflow', 'scroll');
    $('.close-menu').animate({
        right: -25
    }, 50, function() {
        $('.navbar-collapse').animate({
            'margin-right': -300
        }, 100)
    })
}

function centeredSliderText() {
    var el = $('.carousel-caption');
    var slider_height = parseFloat($('#landing-carousel').height());
    var text_height = parseFloat(el.height());
    var margin = parseInt((slider_height - text_height) / 2);
    el.css('top', margin + 'px')
}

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