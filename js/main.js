$(document).ready(function () {

    var rss = "https://cors-anywhere.herokuapp.com/https://www.relyonhorror.com/feed/"; // link to RSS feed

    var item_count = 0; // counter for items, used for navigation and setting the id

    $.ajax({
        type: "GET",
        url: rss,
        dataType: "xml",
        success: function (xml) {
            $(xml).find('item').each(function (_, value) { // for each '<item>', ('_' is placehoder as the indexes are unused,
                [...$(this)[0].children].forEach((node) => { // for each item's child, '[]' is needed to convert it to an array because '$(this)[0].children' is HTML Collection and is not iterable,
                    if (node.nodeName == "content:encoded") { // if node's name is = "content:encoded", '$(this)[0].children' refers to node children of '<item>',
                        let encoded = $(node).text(); // get everything inside '<content:encoded>',

                        let image = encoded.slice(encoded.indexOf("<img"), encoded.indexOf("/>") + 2); // getting the item image, 2 is the length of the closing image tag to include it,

                        let para_start = encoded.indexOf("<p>", encoded.indexOf("<p>") + 1); // start of the description, on the second paragraph (hence the '+ 1'),
                        let para_end = encoded.indexOf("</p>", para_start); // end of the description,

                        let desc = encoded.slice(para_start, para_end + 4); // description, 4 is the length of the closing paragraph tag to include it,

                        let $desc_obj = $(desc); // converting description to a jQuery object,

                        $desc_obj.find("img").remove(); // remove images from description,
                        $desc_obj.find("iframe").remove(); // remove videos from description,
                        $desc_obj.find("br").remove(); // remove break tags
                        $desc_obj.find("a").replaceWith(function () { // replacing links with bare text,
                            return $(this).text();
                        });

                        let clean_desc = $desc_obj[0].outerHTML; // clean description to be shown,

                        if (image) { // if image exists, based on it create the item div,
                            item_count++; // increment counter
                            let link = $(value).find("link")[0].textContent; // link to the original article,
                            let title = $(value).find("title")[0].textContent; // title of the article,
                            let category = $(value).find("category")[0].textContent; // category of the article,
                            let border_style; // style item border,
                            let color_style; // style category color

                            //change item border color and category color based on different categories
                            if (category == "Latest News") {
                                border_style = "border-color: red;";
                                color_style = "color: red;";
                            } else if (category == "Articles") {
                                border_style = "border-color: darkorange;";
                                color_style = "color: darkorange;";
                            } else if (category == "Reviews") {
                                border_style = "border-color: dimgray;";
                                color_style = "color: dimgray;";
                            } else if (category == "Indies") {
                                border_style = "border-color: darkolivegreen;";
                                color_style = "color: darkolivegreen;";
                            } else {
                                border_style = "border-color: red;";
                                color_style = "color: red;";
                            }

                            // multiline js template string for embedding variables within string literal (string interpolation)
                            let content = `
                                <div id="${item_count}" class="item" style="${border_style}">
                                    <h2 class="article_name"><a href="${link}" target="_blank">${title}</a></h2>
                                    <p class="article_category" style="${color_style}">Category: ${category}</p>
                                    ${image}
                                    <div class="article_description">${clean_desc}</div>
                                </div>`;

                            $("#container").append(content); // finally, append the item inside the flex container!

                        }
                    }

                });

            });

            // navigation using spider
            let items_count = document.getElementsByClassName("item").length; // get number of items
            let clicked = 1; // counter for item id
            $(".spider").click(function () {
                clicked++; // increment counter,
                let targetId = "#" + clicked; // id of element,
                let targetElement = $(targetId); // jQuery object of the element,
                if (targetElement.length > 0) { // code to animate screen scroll,
                    let windowHeight = $(window).height();
                    let elementHeight = targetElement.height();
                    let offset = (windowHeight - elementHeight) / 2;
                    $("html, body").animate({
                        scrollTop: targetElement.offset().top - offset
                    }, 100);
                }
                if (clicked < (items_count + 1)) { // if id is less than the id of the last item,
                    var url = window.location.href.split("#")[0] + "#" + clicked; // url is equal to first deleting '#', adding it and adding clicked,
                    window.location.href = url; // open url in window,
                } else if (clicked == (items_count + 1)) { // else if, id is equal to the id of the last item,
                    var url = window.location.href.split("#")[0] + "#" + 1; // url is equal to url of the first element,
                    window.location.href = url; // open url in window,
                    clicked = 1; // reset counter, animate screen again
                    var windowHeight = $(window).height();
                    var firstItemOffset = $(".item").first().offset().top;
                    var scrollTo = firstItemOffset - (windowHeight / 2);
                    $("html, body").animate({ scrollTop: scrollTo }, 1);
                }
            });

            let items = document.querySelectorAll(".item"); // get all items

            items.forEach((item, index) => { // for each item,
                let img = item.querySelector("img:not(.spider)"); // image that is not of a class spider
                if (img) { // if that kind of image exists,
                    img.setAttribute("class", "imgLiquidFill imgLiquid"); // set class attributes of the image for liquid image plugin,
                    let href = img.src; // get source of the image for magnific popup plugin,
                    let anchor = document.createElement("a"); // create anchor element,
                    let anchor_text = document.createTextNode("Show Original Picture"); // create anchor text node,
                    anchor.appendChild(anchor_text); // append anchor text to anchor,
                    anchor.setAttribute("href", href); // set href attribute of anchor to the image source,
                    anchor.setAttribute("class", "zoom-img"); // set class attribute of anchor,
                    item.appendChild(anchor); // append anchor to item,
                }
            });

            $('.zoom-img').magnificPopup({ type: 'image' }); // at the end, add magnific popup to anchor elements of class 'zoom-img'

        },
        error: function () {
            $("#container").text("Failed to get xml");
        }
    });

});