
export function google(query: string) {
    return "https://www.ecosia.org/search?q=" + query.replace(/ +/gm, "+");
};

export function stackOverflow(query: string) {
    return `<https://stackoverflow.com/search?q=${query.replace(/ +/gm, "+")}>`;
}

export let Web = {
    google, stackOverflow
};
