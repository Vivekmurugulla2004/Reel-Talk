/* Google Analytics. Loads only after the page itself is finished. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-07DEE9B5DF');
window.addEventListener('load', function () {
    setTimeout(function () {
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=G-07DEE9B5DF';
        document.head.appendChild(s);
    }, 1500);
});
