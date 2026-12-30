/* NEWSLETTER SUBSCRIPTION – CONNECT BEFORE GOING LIVE.
   1) endpoint: URL of your subscription service. The form POSTs JSON: {"email","consent":true,"captchaToken","source"}.
      Respond 2xx (optionally {"message":"..."}) on success, or 4xx with {"message":"..."} on failure.
      The SERVER MUST verify captchaToken with the CAPTCHA provider (secret key) before subscribing anyone.
   2) captcha.siteKey: Google reCAPTCHA v2 ("I'm not a robot") site key registered for this website's domain.
      (BIX's live site uses reCAPTCHA; its key is bound to bixmalaysia.com and cannot be reused here.)
      To use hCaptcha / Turnstile instead, provide captcha.adapter = {render(el, onToken, onExpire) -> handle, reset(handle)}.
   Until both are set, the form validates but will NOT pretend to subscribe anyone. */
window.BIX_SUBSCRIBE = window.BIX_SUBSCRIBE || {
  endpoint: '',
  captcha: {provider: 'recaptcha', siteKey: ''},
  disclaimerUrl: 'https://www.bixmalaysia.com/Disclaimer'
};
