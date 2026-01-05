// class WordlistParser

function WordlistParser(data_or_text) {
    if (this === window)
        return new WordlistParser(data_or_text)
    this.data = data_or_text;
    this.text = data_or_text;
    this.clean_errors();
}

WordlistParser.prototype.new_report = function(line, text, msg) {
    this.errors[this.errors.length] = {
        line: line,
        text: text,
        msg: msg,
    };
}

WordlistParser.prototype.report = function() {
    var res = "";
    for (var i = 0, mx = this.errors.length; i < mx; i++) {
        res += this.errors[i].msg
            + " | Line "
            + (this.errors[i].line + 1)
            + ': '
            + this.errors[i].text
            + "\n";
    }
    return res;
}

WordlistParser.prototype.clean_errors = function() {
    this.errors = [];
}

WordlistParser.prototype.escape = function(text) {
    return text.replace('"', '\\"');
}

WordlistParser.prototype.unescape = function(text) {
    return text.replace(/\\"/g, '"');
}

WordlistParser.prototype.stringify = function(text) {
    if (typeof text !== 'string')
        text = (text.toString()||'').split('/').slice(1, -1).join('/');
    return this.escape(text);
}

WordlistParser.prototype.toString = function() {
    this.clean_errors();
    if (this.text !== this.data)
        return this.text;
    var res = "";
    for (var i = 0, mx = this.data.length; i < mx; i++) {
        res += '"'
            + this.stringify(this.data[i][0])
            + '": "'
            + this.stringify(this.data[i][1])
            + '"\n';
    }
    this.text = res;
    return this.text;
}

WordlistParser.prototype.toArray = function() {
    if (this.text !== this.data)
        return this.data;
    this.clean_errors();
    var res   = [];
    var pos   = 0;
    var lines = this.text.split('\n');
    var regx  = /^(?:"(.*[^\\])"|([^"].*[^"\\])) *: *(?:"(.*[^\\])"|([^"].*[^"\\]))$/;
    for (var i = 0, mx = lines.length; i < mx; i++) {
        match = regx.exec(lines[i]);
        if (match) {
            var a = match[1] || match[2] || '';
            var b = match[3] || match[4] || '';
            if (!a)
                this.new_report(i, lines[i], 'No search parameter');
            else
                res[pos++] = [this.unescape(a), this.unescape(b)];
        } else if (lines[i])
            this.new_report(i, lines[i], 'Syntax error');
    }
    this.text = res;
    return this.text;
}
