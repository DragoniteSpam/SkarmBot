const Skarm = require("./skarm.js");

module.exports = {    
    google: function(bot, e, query) {
        Skarm.sendMessageDelay(
            e.message.channel,
            "https://www.ecosia.org/search?q=" + query.replace(/ +/gm, "+")
        );
    },
    
    stackOverflow: function(bot, e, query) {
        Skarm.sendMessageDelay(e.message.channel, 
            `<https://stackoverflow.com/search?q=${query.replace(/ +/gm, "+")}>`
        );
    },
}