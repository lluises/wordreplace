// Wordlist code to be injected
// Requires memory.js

(function(){

    // Prevent multiple instances in the same page
    if (window.__word_replace_addon)
        return
    window.__word_replace_addon = true;

    function backaddon(request, sender, sendResponse) {
        setTimeout(apply_wordlist.bind(null, request.wordlist), 0);
    }

    function replace_wordlist(text, wordlist, len) {
        while (len--)
            text = text.replace(wordlist[len][0], wordlist[len][1]);
        return text;
    }

    // https://stackoverflow.com/questions/5558613/replace-words-in-the-body-text/50537862#50537862
    // Modifyied to apply multiple replaces with a wordlist
    function replaceInText(elem, wordlist) {
        var ws_len = wordlist.length;
        for (let node of elem.childNodes) {
            switch (node.nodeType) {
            case Node.ELEMENT_NODE:
                replaceInText(node, wordlist);
                break;
            case Node.TEXT_NODE:
                node.textContent = replace_wordlist(
                    node.textContent,
                    wordlist,
                    ws_len
                );
                break;
            case Node.DOCUMENT_NODE:
                replaceInText(node, wordlist);
            }
        }
    }

    function apply_wordlist(wordlist) {
        document.title = replace_wordlist(
            document.title,
            wordlist,
            wordlist.length
        );
        replaceInText(document.body, wordlist);
    }

    function main() {
        // Apply automatic wordlists
        load_checkboxes(function(names) {
            if (names) {
                load_multiple_wordlists(names, function (wordlist) {
                    apply_wordlist(wordlist);
                });
            }
        });
    }

    // Assign backaddon as a listener for messages from the extension
    browser.runtime.onMessage.addListener(backaddon);

    // Main
    main();
})()
