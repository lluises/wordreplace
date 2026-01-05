window.RESERVED_NAMES = {
    names    : '_names',
    automode : '_automode',
};

window.wordlists_names = [];
window._names_listed = false;

var Storage = browser.storage.local;

function memory_factory_reset(callback) {
    Storage.clear().then(callback);
}

function delete_wordlist(name, callback) {
    console.log("DELETE ", name);
    Storage.remove(name).then(function() {
        var pos = window.wordlists_names.indexOf(name);
        if (pos < 0)
            return callback();
        var data = {};
        window.wordlists_names.splice(pos, 1);
        data[RESERVED_NAMES.names] = window.wordlists_names;
        console.log("CORRECT", data);
        Storage.set(data).then(callback).catch(console.error);
    }).catch(console.error);
}

function write_defaults(callback) {
    var data = window._default_wordlists;
    data[RESERVED_NAMES.names] = Object.keys(data);
    console.log(data);
    Storage.set(data).then(callback);
}

function memory_export(callback) {
    if ( ! window.wordlists_names)
        return load_wordlist(memory_export.bind(null, callback));
    Storage.get(window.wordlists_names).then(function(data) {
        callback(JSON.stringify(data));
    });
}

function memory_import(data, callback, error) {
    block = JSON.parse(data);
    window.wordlists_names = Object.keys(block);
    block[RESERVED_NAMES.names] = window.wordlists_names;
    Storage.set(block).then(callback).catch(error || console.error)
}

function write_wordlist(name, data, callback) {
    var block = {};
    block[name] = data;
    if (window.wordlists_names.indexOf(name) < 0) {
        window.wordlists_names = window.wordlists_names.concat(name);
        block[RESERVED_NAMES.names] = window.wordlists_names;
    }
    console.log(block);
    Storage.set(block).then(callback).catch(console.error);
}

function write_checkboxes(names, callback) {
    console.log("Save checkboxes: ", names);
    var data = {};
    data[RESERVED_NAMES['automode']] = names;
    Storage.set(data).then(callback);
}

function load_checkboxes(callback) {
    Storage.get(
        RESERVED_NAMES.automode
    ).then(function(data) {
        callback(data[RESERVED_NAMES.automode]);
    });
}

function load_multiple_wordlists(names, callback) {
    Storage.get(names).then(function(res){
        var ws = [];
        for (var i = names.length; i--; )
            ws = ws.concat(res[names[i]]);
        var i = ws.length;
        while (i--)
            ws[i][0] = new RegExp(ws[i][0], 'g');
        callback(ws);
    }).catch(console.error);
}

function load_wordlist(name, callback) {
    load_multiple_wordlists([name], callback);
}

function list_wordlists(callback) {
    console.log("List wordlist");
    Storage.get(RESERVED_NAMES.names).then(function(res){
        window.wordlists_names = [];
        list = undefined;
        var raw_list = res[RESERVED_NAMES.names];
        if (raw_list) {
            var reserved = Object.values(RESERVED_NAMES);
            var pos = 0;
            for (var i = raw_list.length; i--; ) {
                if (reserved.indexOf(raw_list[i]) < 0)
                    window.wordlists_names[pos++] = raw_list[i];
            };
            window.wordlists_names.sort();
            list = window.wordlists_names;
        }
        callback(list);
    });
}
