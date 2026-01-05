window._editing_category = null;

function date_to_isoformat(date) {
    var d = date || new Date();
    return ("0" + d.getDate()).slice(-2)
        + "-"
        + ("0"+(d.getMonth()+1)).slice(-2)
        + "-"
        + d.getFullYear()
        + "T"
        + ("0" + d.getHours()).slice(-2)
        + ":"
        + ("0" + d.getMinutes()).slice(-2)
        + ":"
        + ("0" + d.getSeconds()).slice(-2);
}

function click_category(elem) {
    window._editing_category = elem.textContent;
    load_wordlist(elem.textContent, display_wordlist);
}

function display_wordlist(wordlist, name) {
    var name     = name || window._editing_category;
    var category = document.getElementById("category");
    var editor   = document.getElementById("editor");
    document.getElementById("about").style.display = 'none';
    editor.style.display = 'block';
    category.value = name;
    editor.value = WordlistParser(wordlist).toString();
}

function clean_list_buttons(elem) {
    elem.innerHTML = '';
}

function add_list_button(elem, name) {
    var div = document.createElement('div');
    div.className = 'button wordlist';
    div.innerText = name;
    elem.appendChild(div);
}

function popup(msg, no_msg, yes_msg, no, yes) {
    var cont     = document.getElementById("popup");
    var back     = document.getElementById("popup_background");
    var elem_msg = document.getElementById("popup_msg");
    var but_no   = document.getElementById("popup_button_1");
    var but_yes  = document.getElementById("popup_button_2");
    if (typeof yes === 'undefined') {
        but_no.style.opacity = 0;
        yes = function(){};
    }
    else
        but_no.style.opacity = 1;
    elem_msg.innerHTML = msg;
    but_no.innerText   = no_msg;
    but_yes.innerText  = yes_msg;
    back.onclick       = popup_action.bind(null, cont, back, no);
    but_no.onclick     = popup_action.bind(null, cont, back, no);
    but_yes.onclick    = popup_action.bind(null, cont, back, yes);
    cont.style.display = 'block';
    back.style.display = 'block';
    setTimeout(function() {
        cont.style.opacity = 1;
        back.style.opacity = 1;
    }, 10);
}

function popup_msg(msg, ok) {
    ok = ok || 'OK';
    popup(
        msg,
        'easteregg',
        ok,
        function(){}
    );
}

function popup_action(cont, back, callback) {
    cont.style.opacity = 0;
    back.style.opacity = 0;
    setTimeout(function() {
        cont.style.display = 'none';
        back.style.display = 'none';
    }, 210);
    setTimeout(callback, 0);
    return false;
}

function create_menu(elem) {
    var elem = elem || document.getElementsByClassName('list')[0];
    console.log(elem);
    wordlists = list_wordlists(function(names) {
        console.log(names);
        clean_list_buttons(elem);
        if (typeof names === 'undefined') {
            console.log("Saving defaults...");
            write_defaults(create_menu.bind(null, elem));
        } else {
            for (var i = 0, mx = names.length; i < names.length; i++)
                add_list_button(elem, names[i]);
            install_events();
        }
    });
}

function hide_editor_extra_elements() {
    var elems = document.querySelectorAll(".editor_cont > div");
    for (var i = 0; i < elems.length; i++)
        elems[i].style.display = 'none';
}

function action_save_write(cat, data, callback) {
    var fun = (callback || function(){});
    write_wordlist(cat, data, fun);
}

function action_save() {
    if (window._editing_category === null) {
        return popup_msg(
            "You need to select a list or create a new one",
        );
    }
    var elem_cat = document.getElementById("category");
    var cat = elem_cat.value;
    if (cat == '')
        return popup_msg("You must specify a unique category name");
    else if (Object.values(window.RESERVED_NAMES).indexOf(cat) >= 0
             || cat == '_new')
        return popup_msg('"'+cat+'" is a reserved name, sorry');
    var elem_txt = document.getElementById("editor");
    var parser = WordlistParser(elem_txt.value);
    var data   = parser.toArray();
    if (parser.errors.length > 0) {
        return popup_msg(
            "<a style='color: red'><em>Parsing errors:</em></a><br>"
                + "<textarea class='parser_errors' readonly='true'>"
                + parser.report() + "</textarea>",
        );
    }
    if (window._editing_category != cat) {
        if (window.wordlists_names.indexOf(cat) >= 0)
            return popup_msg('The name "'+cat+'" already exists');
        if (window._editing_category != "_new") {
            return action_save_write(cat, data, delete_wordlist.bind(
                null,
                window._editing_category,
                function(){
                    create_menu();
                    window._editing_category = cat;
                    load_wordlist(cat, display_wordlist);
                }
            ));
        }
    }
    action_save_write(cat, data, function(){
        create_menu()
        window._editing_category = cat;
        load_wordlist(cat, display_wordlist);
    });
}

function action_new() {
    window._editing_category = '_new';
    display_wordlist(
        [],
        "Give me a cute name"
    );
}

function action_delete() {
    if (window._editing_category === null)
        return
    if (window._editing_category == '_new')
        return action_about();
    popup(
        'Delete list "'+window._editing_category+'"?',
        "No",
        "Yes",
        function(){},
        delete_wordlist.bind(
            null,
            window._editing_category,
            function() {
                create_menu();
                action_about();
            }
        )
    );
}

function action_reset() {
    popup(
        "<b style='color: red'>DELETE ALL</b> "
            + "lists and perform a factory reset?",
        "No",
        "Yes",
        function(){},
        memory_factory_reset.bind(null, function() {
            window.location.reload();
        })
    );
}

function action_about() {
    hide_editor_extra_elements();
    window._editing_category = null;
    document.getElementById("category").value = 'About';
    document.getElementById("editor").style.display = 'none';
    document.getElementById("about").style.display = 'block';
}

function action_advanced() {
    hide_editor_extra_elements();
    window._editing_category = null;
    document.getElementById("category").value = 'Advanced';
    document.getElementById("editor").style.display = 'none';
    document.getElementById("advanced").style.display = 'block';
}

function action_export() {
    memory_export(function(data){
        var file_name = 'wordreplace_' + date_to_isoformat().replace(/:/g, '-').replace('T', '_') + '.json';
        var elem = document.createElement('a');
        elem.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
        elem.setAttribute('download', file_name);
        elem.style.display = 'none';
        document.body.appendChild(elem);
        elem.click();
        document.body.removeChild(elem);
    });
}

function action_import() {
    /* this = <input type="file"> */
    var file = this.files[0];
    console.log("Importing data...")
    console.log(file);
    if (file) {
        var reader = new FileReader();
        reader.readAsText(file, "UTF-8");
        reader.onload = function(event) {
            data = event.target.result;
            console.log(JSON.parse(data)); // Debug
            memory_import(data, function() {
                // Data imported successfully
                main();
                // window.location = location;
            })
        }
        reader.onerror = function(event) {
            alert("error reading file");
            console.error(event)
        }
        console.log(reader);
    }
}

function button_action() {
    if (this.classList.contains('wordlist'))
        return click_category(this);
    action = (
        { "button_save"    : action_save,
          "button_new"     : action_new,
          "button_delete"  : action_delete,
          "button_reset"   : action_reset,
          "button_about"   : action_about,
          "button_options" : action_advanced,
          "button_export"  : action_export,
        }[this.id]
    );
    return (action || function(){})();
}

function multibind(event, callback, elements) {
    var i = elements.length;
    while (i--)
        elements[i].addEventListener(event, callback);
}

function install_events() {
    multibind(
        "click",
        button_action,
        document.querySelectorAll(".button, .clickable")
    );
    document.getElementById('import_file').onchange = action_import;
}

function main() {
    create_menu()
}

window.onload = main;
