function load_and_show_checkboxes() {
    load_checkboxes(function(names){
        if (names) {
            if (names.length == window.wordlists_names.length)
                names[names.length] = '_All';
            edit_checkboxes(names || [], true);
        }
    });
}

function clean_list_buttons(elem) {
    elem.innerHTML = '';
}

function add_list_button(elem, name) {
    var tr = document.createElement('tr');
    tr.className = 'button'
    var td1 = document.createElement('td');
    td1.className = 'left';
    var td2 = document.createElement('td');
    td2.className = 'right';
    var div = document.createElement('div');
    div.className = 'wordlist';
    div.innerText = name;
    var label = document.createElement('label');
    label.className = 'switch';
    var input = document.createElement('input');
    input.className = 'checkbox';
    input.type = 'checkbox';
    input.name = name;
    var span = document.createElement('span');
    span.className = 'slider round';
    elem.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    td1.appendChild(div);
    td2.appendChild(label);
    label.appendChild(input);
    label.appendChild(span);
}

function create_menu(elem) {
    if (window._names_listed)
        return;
    console.log(elem);
    wordlists = list_wordlists(function(names) {
        console.log(names);
        if (typeof names === 'undefined') {
            console.log("Saving defaults...");
            write_defaults(create_menu.bind(null, elem));
        } else {
            var mx = names.length;
            for (var i = 0; i < names.length; i++)
                add_list_button(elem, names[i]);
            window._names_listed = true;
        }
        load_and_show_checkboxes();
    });
}

function inject_wordlists(wordlist) {
    console.log(wordlist);
    setTimeout(function(){
	var gettingActiveTab = browser.tabs.query({
            active: true,
            currentWindow: true
        }).then((tabs) => {
	    browser.tabs.sendMessage(tabs[0].id, {
                wordlist: wordlist,
            });
	    window.close();
        });
    }, 10);
}

function get_checkboxes() {
    var boxes = document.getElementsByClassName('checkbox');
    var names = [];
    var pos = 0;
    for (var i = boxes.length; i--; ) {
        if (boxes[i].checked) {
            if (boxes[i].name == '_All') {
                names = window.wordlists_names;
                break;
            }
            names[pos++] = boxes[i].name;
        }
    }
    return names;
}

function edit_checkboxes(names, state) {
    for (var i = names.length; i--; )
        document.getElementsByName(names[i])[0].checked = state;
}

// Clicks
function click(e) {
    var elem = e.target;
    console.log(e);
    if (elem.classList.contains("wordlist")) {
        var names = [elem.textContent]
        if (elem.classList.contains('all'))
            names = window.wordlists_names;
        else if (elem.classList.contains('apply'))
            names = get_checkboxes();
        console.log("Wordlists to apply: ", names);
        load_multiple_wordlists(names, inject_wordlists);
    } else if (elem.classList.contains("checkbox")) {
        var name  = elem.name;
        var names = [];
        if (name == "_All") {
            edit_checkboxes(window.wordlists_names, elem.checked);
            if (elem.checked)
                names = window.wordlists_names;
        } else {
            names = get_checkboxes();
            if ( ! elem.checked)
                edit_checkboxes(['_All'], false);
            else if (names.length == window.wordlists_names.length)
                edit_checkboxes(['_All'], true);
        }
        write_checkboxes(names, function(_){});
    } else if (elem.classList.contains("settings")) {
        chrome.tabs.create({
            url: chrome.runtime.getURL('/html/options.html')
        });
    }
};

window.onload = function(){
    document.addEventListener("click", click);
    create_menu(document.getElementsByClassName('list')[0]);
};
