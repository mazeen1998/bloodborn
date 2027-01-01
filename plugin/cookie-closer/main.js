// Presses the button that says no in a cookie question. It never presses one that says yes: where there is no "no", the question stays.

// The "no" button of widespread consent tools. These names belong to them alone, so their words don't matter.
const KNOWN = [
    '#onetrust-reject-all-handler', '.ot-pc-refuse-all-handler',                        // OneTrust
    '#CybotCookiebotDialogBodyButtonDecline', '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll', // Cookiebot
    '#didomi-notice-disagree-button', '.didomi-continue-without-agreeing',              // Didomi
    '#truste-consent-required',                                                         // TrustArc
    '.cky-btn-reject', '.cmplz-deny', '.cc-deny', '.cn-decline', '#cookie_action_close_header_reject', '.cli_action_button[data-cli_action=reject]',
    '.iubenda-cs-reject-btn', '.osano-cm-denyAll', '.cm-btn-decline', '.cmpboxbtnno', '#tarteaucitronAllDenied2', '.axeptio_btn_dismiss',
    '.moove-gdpr-infobar-reject-btn', '#hs-eu-decline-button', '.termly-styles-module-denyAll',
    '[data-cky-tag=reject-button]', '[data-cookiefirst-action=reject]', '.borlabs-cookie-refuse', '.brlbs-btn-accept-only-essential',
].join(', ')

// OneTrust without "no" in its first question often has it in its settings, which are in the page already.
const ONETRUST_MORE = '#onetrust-pc-btn-handler', ONETRUST_NO = '.ot-pc-refuse-all-handler'

// What may hold such a question. Never the page as a whole: many put a word like "cookie-open" on <body>.
const named = ['cookie', 'consent', 'gdpr', 'cmp-', 'cmpbox', 'privacy-banner', 'privacy-manager'].flatMap(x => [`[id*="${x}" i]`, `[class*="${x}" i]`, `[aria-label*="${x}" i]`])
const BOXES = `:is(${named.join(', ')}, dialog, [role=dialog], [role=alertdialog], [aria-modal=true]):not(html, body, button, a, input, script, style, svg, path)`
const BUTTONS = 'button, [role=button], input[type=button], input[type=submit], a'
// Only these: one answer of the browser has at most 1000 elements, and some pages have more links than that.
const INSIDE = `${BOXES} :is(${BUTTONS})`

// Whole answers only, in small letters. Each of these can only be a no to cookies.
const NO = new Set(`reject all|reject all cookies|reject cookies|reject optional cookies|reject non-essential|reject non-essential cookies|reject additional cookies|reject all optional cookies
reject all and close|decline all|decline all cookies|decline cookies|decline optional cookies|decline non-essential cookies|deny all|deny all cookies|refuse all|refuse all cookies|refuse cookies|disagree to all
only necessary|only necessary cookies|necessary only|necessary cookies only|use necessary cookies only|only use necessary cookies|allow necessary cookies only|accept only necessary cookies|accept necessary cookies only|accept only necessary|accept necessary only
only essential|only essential cookies|essential only|essential cookies only|accept only essential cookies|accept essential cookies only|accept only essential|use essential cookies only|allow essential cookies only
only allow essential cookies|strictly necessary only|strictly necessary cookies only|required only|required cookies only|only required cookies|do not allow cookies|don't allow cookies|do not accept cookies|don't accept cookies|continue without accepting|continue without agreeing|continue without cookies
alle ablehnen|alles ablehnen|alle cookies ablehnen|cookies ablehnen|cookies verbieten|alle cookies verbieten|optionale cookies ablehnen|nur notwendige|nur notwendige cookies|nur notwendige akzeptieren|nur notwendige cookies akzeptieren|nur notwendige cookies verwenden|nur notwendige cookies zulassen|nur erforderliche|nur erforderliche cookies|nur erforderliche cookies akzeptieren|nur essenzielle cookies|nur essenzielle cookies akzeptieren|nur technisch notwendige|nur technisch notwendige cookies|weiter ohne einwilligung|ohne einwilligung fortfahren
tout refuser|refuser tout|refuser tous les cookies|refuser les cookies|continuer sans accepter|cookies essentiels uniquement|uniquement les cookies essentiels
rechazar todo|rechazar todas|rechazar todas las cookies|rechazar cookies|rechazar las cookies|continuar sin aceptar|solo necesarias|solo las necesarias|solo cookies necesarias
rifiuta tutto|rifiuta tutti|rifiuta tutti i cookie|rifiuta i cookie|continua senza accettare|solo necessari|solo cookie necessari
alles weigeren|alle cookies weigeren|cookies weigeren|alles afwijzen|alleen noodzakelijk|alleen noodzakelijke cookies|doorgaan zonder te accepteren
rejeitar tudo|rejeitar todos|rejeitar todos os cookies|rejeitar cookies|recusar tudo|recusar todos|apenas necessários|somente necessários|continuar sem aceitar
odrzuć wszystkie|odrzuć wszystko|odrzuć wszystkie pliki cookie|tylko niezbędne|kontynuuj bez akceptacji
avvisa alla|avvisa alla cookies|neka alla|endast nödvändiga|endast nödvändiga cookies|bara nödvändiga|afvis alle|afvis alle cookies|kun nødvendige|kun nødvendige cookies|avvis alle|avslå alle|bare nødvendige
hylkää kaikki|vain välttämättömät|vain välttämättömät evästeet|odmítnout vše|odmítnout všechny|pouze nezbytné|összes elutasítása|csak a szükségesek|respinge tot|respinge toate|απόρριψη όλων|tümünü reddet`.split(/[|\n]/))
// These mean no just as well, but to other questions too. They count only within a box that speaks of cookies and nothing much else.
const SHORT_NO = new Set('i do not accept|i do not agree|reject|decline|deny|refuse|disagree|i disagree|i decline|no|no thanks|no, thanks|no thank you|no, thank you|ablehnen|nein|nein, danke|refuser|non merci|je refuse|rechazar|no, gracias|rifiuta|no, grazie|weigeren|afwijzen|nee|rejeitar|recusar|odrzuć|avvisa|neka|afvis|avvis|avslå|hylkää|odmítnout|elutasítom|respinge|reddet'.split('|'))
const COOKIES = /cookie|gdpr|dsgvo|plików|evästei|информац.*куки|çerez|similar technolog/i
// "Consent" alone is asked for by sign-ins, doctors and schools, too. It is about cookies only together with what those pay for.
const CONSENT = /consent|einwillig|consentement|consentimiento|consenso|toestemming/i, TRADE = /advertis|personali[sz]ed|tracking|our partners|vendors|legitimate interest|werbung|publicit|publicidad|pubblicit|advertentie/i
const isOnCookies = text => COOKIES.test(text) || CONSENT.test(text) && TRADE.test(text)
// Somebody else wants to get at something of the user's, or a person is asked about a person.
const ACCESS = /access (to )?your|your (name|e-?mail|location|camera|microphone|contacts|calendar|photos)|patient|treatment|surgery|parental/i
// A whole article or shop isn't a question.
const LONG = 6000, SHORT = 2500
// Questions that mention cookies in their small print only.
const OTHER = /newsletter|subscri|sign up|notification|your age|years old|abonn|angemeldet/i

const plain = text => (text ?? '').toLowerCase().replace(/[\u2018\u2019]/g, '\'').replace(/[\s\u00a0]+/g, ' ').replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')
const holds = ([x, y, w, h], [a, b, c, d]) => a >= x - 2 && b >= y - 2 && a + c <= x + w + 2 && b + d <= y + h + 2
const size = ([, , w, h]) => w * h
/// A link that leads to another page is no button.
const leadsAway = (href, url) => !!href && !/^javascript:/i.test(href) && !(href.includes('#') && href.split('#')[0] === url.split('#')[0])

/// The button that says no among all that is in sight, or undefined.
const find = (buttons, boxes, url) => {
    const asking = boxes.filter(x => size(x.box) > 0 && x.text?.length < LONG && isOnCookies(x.text) && !ACCESS.test(x.text.slice(0, 300)))
    return buttons.find(b => {
        if (!b.seen || leadsAway(b.href, url)) return false
        const words = [b.text, b.value, b['aria-label']].map(plain).find(x => x) ?? ''
        const isSure = NO.has(words)
        if (!isSure && !SHORT_NO.has(words)) return false
        return asking.some(x => holds(x.box, b.box) && plain(x.text).includes(plain(b.text)) &&
            (isSure || x.text.length < SHORT && COOKIES.test(x.text.slice(0, 300)) && !OTHER.test(x.text)))
    })
}

// A page that builds one dialog after the other all day shall not keep us busy.
const MOST_LOOKS = 60

hemo.on('page', p => {
    const done = new Map
    // Some tools ask in a frame of their own without any telling name. A short frame that speaks of cookies is the question itself.
    const boxesHere = p.inFrame ? `body, ${BOXES}` : BOXES
    let isOver = false, isBusy = false, tries = 0, looks = 0, all = 0, pressed = 0, timer

    // Whoever asks for the cookie settings wants to see them.
    p.on('click', BUTTONS, async ({ el }) => {
        // Our own press comes by here as well.
        if (isOver || Date.now() - pressed < 1000) return
        const [it] = await p.read(el, 'text', 'id', 'class')
        if (it && /cookie|consent|privacy|datenschutz|confidentialit|privacidad/i.test(`${it.text?.slice(0, 200)} ${it.id} ${it.class}`)) isOver = true
    })

    // Again only once and after a while: a page may show its question before its button works.
    const may = ({ el }) => !done.has(el) || done.get(el).times < 2 && Date.now() - done.get(el).at > 2000
    const press = async b => {
        if (!may(b)) return
        done.set(b.el, { at: Date.now(), times: (done.get(b.el)?.times ?? 0) + 1 })
        tries++
        pressed = Date.now()
        await p.click(b.el)
    }

    const look = async () => {
        if (isOver || isBusy) return
        isBusy = true
        try {
            const known = (await p.read(KNOWN, 'seen')).find(x => x.seen)
            if (known) return await press(known)
            const [more] = await p.read(ONETRUST_MORE, 'seen')
            if (more?.seen && (await p.read(ONETRUST_NO)).length) return await press(more)
            const boxes = await p.read(boxesHere, 'text', 'box')
            if (!boxes.length) return
            const b = find(await p.read(p.inFrame ? BUTTONS : INSIDE, 'text', 'value', 'aria-label', 'href', 'seen', 'box'), boxes, p.url)
            if (b) await press(b)
        } finally {
            isBusy = false
            // A question may slide in, or need a second press in its settings. Four presses are enough for any.
            if (tries >= 4) isOver = true
            else if (++all < MOST_LOOKS && ++looks < 8) again()
        }
    }
    const again = () => {
        clearTimeout(timer)
        timer = setTimeout(() => look().catch(() => {}), looks < 4 ? 400 : 1500)
    }
    const wake = () => {
        if (isOver || all >= MOST_LOOKS) return
        looks = Math.min(looks, 4)
        again()
    }
    p.on('appears', KNOWN, wake)
    p.on('appears', p.inFrame ? BUTTONS : BOXES, wake)
})
