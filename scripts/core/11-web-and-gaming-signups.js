// Old-style sign-up and log-in pages for YouTube (2006, 2008, 2017), Google (2017), Xbox (2003, 2009,
// 2011) and Roblox (2006 to 2020), one set per era. Each page function draws its HTML into the screen,
// wires the buttons, and hands the finished form to socialSignup().
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// not renamed (other files may use them). Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. YOUTUBE 2006 AND 2008 SIGN-UP PAGES (line 23)
//  2. YOUTUBE 2017 AND GOOGLE 2017 LOG-IN AND SIGN-UP PAGES (line 534)
//  3. XBOX 2011 SIGN-UP PAGES (line 921)
//  4. XBOX 2009 SIGN-UP PAGES (line 1151)
//  5. XBOX 2003 PASSPORT SIGN-UP PAGES (line 1329)
//  6. ROBLOX HELPERS AND THE 2020 SIGN-UP PAGE (line 1520)
//  7. ROBLOX 2018 SIGN-UP PAGE (line 1714)
//  8. ROBLOX 2017 LOG-IN AND SIGN-UP PAGES (line 1883)
//  9. ROBLOX 2014 LOG-IN AND SIGN-UP PAGE (line 2099)
//  10. ROBLOX 2013 LOG-IN AND SIGN-UP PAGES (line 2268)
//  11. ROBLOX 2006 HOME AND SIGN-UP PAGES (line 2468)
//  12. ROBLOX 2010 SIGN-UP PAGE (line 2597)
//  13. HANDLE CARD (PICKING A USERNAME) (line 2687)

// =================================================================================================
// 1. YOUTUBE 2006 AND 2008 SIGN-UP PAGES
// =================================================================================================
function yt2006Signup(key, addr, callback, mode = "up") {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_YOUTUBE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const emailOpts = emails
    .map((email) => `<option${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`)
    .join("");
  const countries = Object.entries(window.COUNTRIES || {})
    .map(([code, [name]]) => [code, name])
    .sort((left, right) => left[1].localeCompare(right[1]));
  const countryOpts =
    `<option value="">---</option><option value="us">${FL_I18N.L("MY_JOB_UNITED_STATES")}</option>` +
    countries
      .filter(([code]) => code !== "us")
      .map(([code, label]) => `<option value="${code}">${escAttr(label)}</option>`)
      .join("");
  const selectBox = (id, options) =>
    `<select id="${id}"><option value="">---</option>${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("")}</select>`;
  const tabs = [FL_I18N.L("SPEND_EVENTS_HOME"), FL_I18N.L("WEB_AND_VIDEOS"), FL_I18N.L("WEB_AND_CHANNELS"), FL_I18N.L("WEB_AND_GROUPS"), FL_I18N.L("WEB_AND_MEMBERS"), FL_I18N.L("WEB_AND_UPLOAD")]
    .map((label, index) => `<a${index === 0 ? ' class="on"' : ""}>${label}</a>`)
    .join("");
  const accountMenu = [
    L("WEB_AND_MY_VIDEOS"),
    L("WEB_AND_MY_FAVORITES"),
    L("WEB_AND_MY_MESSAGES"),
    L("WEB_AND_MY_SUBSCRIPTIONS"),
    L("WEB_AND_MY_PLAYLISTS"),
    L("WEB_AND_MY_GROUPS"),
    L("WEB_AND_MY_PROFILE"),
  ]
    .map((label) => `<a>${label}</a>`)
    .join("<i>|</i>");
  const leftSide =
    `<div class="y6side"><h2 style="color:#03c;font-size:12px">${FL_I18N.L("WEB_AND_LOG_IN")}</h2><div style="margin-bottom:6px">${FL_I18N.L("WEB_AND_ALREADY_A_MEMBER_LOG_IN")}</div>
        <div class="y6err" id="y6le"></div>
        <table><tr><td class="y6l">${FL_I18N.L("WEB_AND_USER_NAME")}</td><td><input type="text" id="y6lu" maxlength="20" autocomplete="off" spellcheck="false"></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WEB_AND_PASSWORD")}</td><td><input type="password" id="y6lp" maxlength="128" autocomplete="off"></td></tr>
        <tr><td></td><td><button id="y6lb">${FL_I18N.L("WEB_AND_LOG_IN")}</button></td></tr>
        <tr><td></td><td class="y6s" style="padding-top:4px"><b>${FL_I18N.L("WEB_AND_FORGOT")}</b> <a id="y6fu">username</a> | <a id="y6fp">password</a></td></tr></table></div>`;
  const rightSide =
    `<div class="y6side"><h2>${FL_I18N.L("WEB_AND_WHAT_IS_YOUTUBE")}</h2><div>${FL_I18N.L("WEB_AND_YOUTUBE_IS_A_WAY_TO")}</div>
        <ul><li>${FL_I18N.L("WEB_AND_UPLOAD_TAG_AND_SHARE_YOUR")}</li><li>${FL_I18N.L("WEB_AND_BROWSE_THOUSANDS_OF_ORIGINAL_VIDEOS")}</li><li>${FL_I18N.L("WEB_AND_FIND_JOIN_AND_CREATE_VIDEO")}</li>
        <li>${FL_I18N.L("WEB_AND_CUSTOMIZE_YOUR_EXPERIENCE_WITH_PLAYLISTS")}</li><li>${FL_I18N.L("WEB_AND_INTEGRATE_YOUTUBE_WITH_YOUR_WEBSITE")}</li></ul>
        <div>${FL_I18N.L("WEB_AND_TO_LEARN_MORE_ABOUT_OUR")} <a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a> section.</div></div>`;
  sList.innerHTML = `${YT06_CSS}<div class="yt06"><div class="y6hd"><img class="y6logo" id="y6home" src="social/youtube/2006-logo_sm.gif" alt="YouTube"><img class="y6tag" src="social/youtube/2006-tagline-20pt.gif" alt="Broadcast Yourself">
        <div class="y6ut"><a id="y6su">${FL_I18N.L("WEB_AND_SIGN_UP")}</a> | <a id="y6li">${FL_I18N.L("WEB_AND_LOG_IN")}</a> | <a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></div></div>
      <div class="y6sr"><input type="text" maxlength="128"><button>${FL_I18N.L("SOCIAL_ACCOUNTS_SEARCH")}</button></div>
      <div class="y6tabs">${tabs}</div><div class="y6sub">${accountMenu}</div>${mode === "in"
      ? `<h1>${FL_I18N.L("WEB_AND_LOG_IN")}</h1>${leftSide}${rightSide}`
      : `<h1>${FL_I18N.L("WEB_AND_JOIN_YOUTUBE")}</h1><div class="lightFocusBox"><div class="y6bh">${FL_I18N.L("WEB_AND_SIGN_UP")}</div>
        <div class="y6lead">${FL_I18N.L("WEB_AND_JOINING_YOUTUBE_IS_FREE_AND")}</div><div class="y6req">${FL_I18N.L("WEB_AND_ALL_FIELDS_REQUIRED")}</div>
        <div class="y6err" id="y6e"></div>
        <table><tr><td class="y6l">${FL_I18N.L("WEB_AND_EMAIL_ADDRESS")}</td><td><select id="y6m" style="width:100%;max-width:184px">${emailOpts}</select></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WEB_AND_USER_NAME_2")}</td><td><input type="text" id="y6u" maxlength="20" autocomplete="off" spellcheck="false"></td></tr>
        <tr><td class="y6l">${FL_I18N.L("BANKING_AND_PASSWORD")}</td><td><input type="password" id="y6p" maxlength="128" autocomplete="off"></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WEB_AND_CONFIRM_PASSWORD_2")}</td><td><input type="password" id="y6p2" maxlength="128" autocomplete="off"></td></tr>
        <tr><td class="y6l">${FL_I18N.L("JOBS_AND_COUNTRY")}</td><td><select id="y6c" style="width:100%;max-width:184px">${countryOpts}</select></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WEB_AND_POSTAL_CODE")}</td><td><input type="text" id="y6z" maxlength="10" autocomplete="off" style="max-width:90px"><div class="y6s">${FL_I18N.L("WEB_AND_REQUIRED_FOR_US_UK")} &amp; ${FL_I18N.L("WEB_AND_CANADA_ONLY")}</div></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WAR_AND_GENDER")}</td><td class="y6g"><label><input type="radio" name="y6g" value="m">${FL_I18N.L("WAR_AND_MALE")}</label><label><input type="radio" name="y6g" value="f">${FL_I18N.L("WAR_AND_FEMALE")}</label></td></tr>
        <tr><td class="y6l">${FL_I18N.L("WEB_AND_DATE_OF_BIRTH")}</td><td>${selectBox(
          "y6bm",
          [FL_I18N.L("WEB_AND_JAN"), FL_I18N.L("WEB_AND_FEB"), FL_I18N.L("WEB_AND_MAR"), FL_I18N.L("WEB_AND_APR"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("WEB_AND_JUN"), FL_I18N.L("WEB_AND_JUL"), FL_I18N.L("WEB_AND_AUG"), FL_I18N.L("WEB_AND_SEP"), FL_I18N.L("WEB_AND_OCT"), FL_I18N.L("WEB_AND_NOV"), FL_I18N.L("WEB_AND_DEC")].map(
            (label, index) => [index + 1, label],
          ),
        )} ${selectBox(
          "y6bd",
          Array.from(
            {
              length: 31,
            },
            (label, index) => [index + 1, index + 1],
          ),
        )} ${selectBox(
          "y6by",
          Array.from(
            {
              length: 100,
            },
            (label, index) => [year - index, year - index],
          ),
        )}</td></tr>
        <tr><td></td><td style="padding-top:8px"><label class="y6ck"><input type="checkbox" checked>${FL_I18N.L("WEB_AND_SIGN_ME_UP_FOR_THE")}</label></td></tr>
        <tr><td></td><td class="y6s" style="padding-top:6px">${FL_I18N.L("WEB_AND_I_CERTIFY_I_AM_OVER")}<br>${FL_I18N.L("WEB_AND_I_AGREE_TO_THE")} <a>${FL_I18N.L("WEB_AND_TERMS_OF_USE_2")}</a> and <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY_2")}</a>.</td></tr>
        <tr><td></td><td style="padding-top:10px"><button id="y6go">${FL_I18N.L("WEB_AND_SIGN_UP")}</button></td></tr></table></div>${leftSide}${rightSide}`}<div class="y6ft"><a>${FL_I18N.L("WEB_AND_OUR_BLOG")}</a> | <a>${FL_I18N.L("WEB_AND_EXPLORE_YOUTUBE")}</a> | <a>${FL_I18N.L("WEB_AND_ABOUT_US")}</a> | <a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a> | <a>${FL_I18N.L("WEB_AND_SAFETY_TIPS")}</a> | <a>${FL_I18N.L("SOCIAL_ACCOUNTS_DEVELOPERS")}</a> | <a>${FL_I18N.L("WEB_AND_TERMS_OF_USE")}</a> | <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a> | <a>${FL_I18N.L("WEB_AND_COPYRIGHT_NOTICES")}</a></div>
      <div class="y6cp">${FL_I18N.L("WEB_AND_COPYRIGHT")} &copy; ${FL_I18N.L("WEB_AND_YOUTUBE_INC", { YEAR: year })}&trade; <img src="social/youtube/2006-rss.gif" alt="RSS"></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const showPage = (nextMode) => {
    play("choice");
    yt2006Signup(key, addr, callback, nextMode);
  };
  byId("y6home").onclick = byId("y6su").onclick = () => showPage("up");
  byId("y6li").onclick = () => showPage("in");
  const showLoginMsg = (text) => {
    const errBox = byId("y6le");
    errBox.innerHTML = text;
    errBox.classList.add("on");
  };
  pwAutofill(byId("y6lp"), [byId("y6lp")], 128);
  byId("y6fu").onclick = byId("y6fp").onclick = () => {
    play("choice");
    showLoginMsg(L("WEB_AND_WE_SENT_THE_DETAILS_TO"));
  };
  byId("y6lb").onclick = () => {
    play("choice");
    const user = String(byId("y6lu").value || "").trim();
    const pw = byId("y6lp").value;
    if (!user || !pw) {
      return showLoginMsg(L("WEB_AND_PLEASE_ENTER_YOUR_USER_NAME"));
    }
    const found = Object.keys(state.social).find(
      (candidate) =>
        socBase(candidate) === "youtube" &&
        !state.social[candidate].stranger &&
        String(state.social[candidate].handle || "").toLowerCase() === user.toLowerCase(),
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        return showLoginMsg(L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_SUSPENDED"));
      } else {
        openSocialAccount(found);
        return;
      }
    } else {
      return showLoginMsg(L("WEB_AND_INVALID_USERNAME_OR_PASSWORD"));
    }
  };
  if (mode === "in") {
    return screen.classList.add("open");
  }
  const field = byId("y6c");
  field.value = COUNTRIES[state.country] ? state.country : "";
  const showEmailMsg = (text) => {
    const emailBox = byId("y6e");
    emailBox.innerHTML = text;
    emailBox.classList.add("on");
    sList.scrollTop = 0;
  };
  if (!emails.length) {
    showEmailMsg(L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
  }
  pwAutofill(byId("y6p"), [byId("y6p"), byId("y6p2")], 128);
  byId("y6go").onclick = () => {
    play("choice");
    byId("y6e").classList.remove("on");
    const email = byId("y6m").value;
    const handle = String(byId("y6u").value || "").trim();
    const pw = byId("y6p").value;
    const radio = sList.querySelector("input[name=y6g]:checked");
    const month = +byId("y6bm").value;
    const day = +byId("y6bd").value;
    const birthYear = +byId("y6by").value;
    if (!email) {
      return showEmailMsg(L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
    }
    if (!handle) {
      return showEmailMsg(L("WEB_AND_PLEASE_ENTER_A_USER_NAME"));
    }
    if (!/^[A-Za-z0-9]+$/.test(handle)) {
      return showEmailMsg(L("WEB_AND_USER_NAME_CAN_ONLY_CONTAIN"));
    }
    if (handle.length < 3) {
      return showEmailMsg(L("WEB_AND_USER_NAME_MUST_BE_AT"));
    }
    if (isBadName(handle)) {
      return showEmailMsg(L("WEB_AND_THAT_USER_NAME_IS_NOT"));
    }
    const owner = npcOwner("youtube", handle);
    const taken = Object.keys(state.social).some(
      (other) =>
        socBase(other) === "youtube" &&
        other !== key &&
        String(state.social[other].handle || "").toLowerCase() === handle.toLowerCase(),
    );
    if ((owner && !owner.sold) || taken) {
      return showEmailMsg(L("WEB_AND_THE_USER_NAME_IS_ALREADY", { ESC_ATTR: escAttr(handle) }));
    }
    if (pw.length < 6) {
      return showEmailMsg(L("WEB_AND_YOUR_PASSWORD_MUST_BE_AT"));
    }
    if (pw !== byId("y6p2").value) {
      return showEmailMsg(L("WEB_AND_THE_PASSWORDS_YOU_ENTERED_DO"));
    }
    if (!field.value) {
      return showEmailMsg(L("WEB_AND_PLEASE_SELECT_A_COUNTRY"));
    }
    if (["us", "gb", "ca"].includes(field.value) && !String(byId("y6z").value || "").trim()) {
      return showEmailMsg(L("WEB_AND_PLEASE_ENTER_YOUR_POSTAL_CODE"));
    }
    if (!radio) {
      return showEmailMsg(L("WEB_AND_PLEASE_SELECT_YOUR_GENDER"));
    }
    if (!month || !day || !birthYear || new Date(birthYear, month - 1, day).getMonth() !== month - 1) {
      return showEmailMsg(L("WEB_AND_PLEASE_ENTER_A_VALID_DATE"));
    }
    if (year - birthYear < 13) {
      return showEmailMsg(L("WEB_AND_YOU_MUST_BE_OVER_13"));
    }
    socialSignup(key, email, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    if (callback) {
      callback();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
const YT08_S = "url(social/youtube/2008-master.gif) no-repeat";
const YT08_CSS = `<style>\n    .yt08{background:#fff;color:#000;font:12px Arial,sans-serif;min-height:100%;padding:4px 8px 0;box-sizing:border-box}\n    .yt08 a{color:#03c;cursor:pointer}\n    .yt08 .y8mh{display:flex;align-items:flex-start;gap:8px}\n    .yt08 .y8logo{width:132px;height:63px;background:#fff ${YT08_S} 0 0;flex:none;cursor:pointer;margin:1px 0 6px}\n    .yt08 .y8ui{margin-left:auto;text-align:right;font-size:11px}\n    .yt08 .y8ul{display:flex;justify-content:flex-end;flex-wrap:wrap;row-gap:3px}\n    .yt08 .y8ul span{border-left:1px solid #000;padding-left:6px;margin-left:6px;line-height:12px}\n    .yt08 .y8ul span:first-child{border-left:none;padding-left:1px;margin:0}\n    .yt08 .y8ul a{text-decoration:none}\n    .yt08 .y8lg{margin-top:8px}\n    .yt08 .y8lg a{text-decoration:none;border-bottom:1px dotted #03c}\n    .yt08 .y8tabs{display:flex;gap:5px;margin:2px 0 0}\n    .yt08 .y8tab{flex:1;display:flex;min-width:0;background:${YT08_S} 0 -137px}\n    .yt08 .y8tab i{flex:none;width:5px;height:28px;background:${YT08_S} -152px 0}\n    .yt08 .y8tab i+a+i{background-position:-157px 0}\n    .yt08 .y8tab a{flex:1;min-width:0;height:22px;padding-top:6px;text-align:center;color:#039;font:700 13px Arial,sans-serif;text-decoration:none;white-space:nowrap;overflow:hidden}\n    .yt08 .y8tab.on{background-position:0 -100px}\n    .yt08 .y8tab.on i{background-position:-142px 0}\n    .yt08 .y8tab.on i+a+i{background-position:-147px 0}\n    .yt08 .y8tab.on a{color:#333}\n    .yt08 .y8bar{display:flex;height:37px;margin-top:0}\n    .yt08 .y8bar>i{flex:none;width:5px;height:37px;background:${YT08_S} -132px 0}\n    .yt08 .y8bar>i:last-child{background-position:-137px 0}\n    .yt08 .y8sb{flex:1;min-width:0;display:flex;align-items:center;gap:4px;padding:0 4px;background:url(social/youtube/2008-master.gif) repeat-x 0 -63px}\n    .yt08 .y8sb input{flex:1;min-width:0;border:1px solid #999;padding:2px 0 3px 2px;font-size:13px}\n    .yt08 .y8sb select{font-size:12px;max-width:72px}\n    .yt08 .y8sb button,.yt08 .y8sbt{font:12px Arial,sans-serif;padding:1px 5px}\n    .yt08 .y8up{display:flex;flex:none;text-decoration:none!important}\n    .yt08 .y8up i{width:5px;height:25px;background:${YT08_S} -132px -37px}\n    .yt08 .y8up i+b+i{background-position:-137px -37px}\n    .yt08 .y8up b{height:20px;padding:5px 7px 0;background:${YT08_S} 0 -174px;background-repeat:repeat-x;color:#000;font-size:12px}\n    .yt08 h1{font-size:19px;font-weight:700;margin:15px 0 3px}\n    .yt08 .y8main{border-top:1px solid #ccc;padding-top:14px}\n    .yt08 .y8t{font-weight:700;padding-bottom:4px}\n    .yt08 .y8of{border:1px solid #999;padding:5px;margin-bottom:16px}\n    .yt08 .y8if{border:1px solid #ccc;background:#eee;padding:6px 4px}\n    .yt08 table{border-collapse:separate;width:100%}\n    .yt08 td{padding:4px;vertical-align:top}\n    .yt08 td.y8l{text-align:right;white-space:nowrap;width:1%;padding-top:7px}\n    .yt08 td input[type=text],.yt08 td input[type=password]{width:100%;max-width:200px;box-sizing:border-box;font:13px Arial,sans-serif;padding:2px;border:2px inset #ddd}\n    .yt08 td select{font:12px Arial,sans-serif;max-width:100%}\n    .yt08 .y8inf{font-size:11px;margin:3px 0}\n    .yt08 .y8pw{height:2px;width:180px;max-width:100%;background:#e0e0e0;margin-top:2px}\n    .yt08 .y8pw b{display:block;height:2px;width:0}\n    .yt08 .y8ca{font-size:11px;text-decoration:none}\n    .yt08 .y8ok{font-size:11px;font-weight:700;margin-top:2px}\n    .yt08 .y8cap{display:flex;align-items:flex-end;gap:6px}\n    .yt08 .y8cap canvas{border:1px solid #ccc;background:#fff;width:150px;height:46px}\n    .yt08 .y8ck{display:flex;gap:4px;align-items:flex-start}\n    .yt08 .y8ck input{margin:1px 0 0}\n    .yt08 .y8warn{font-size:11.5px;line-height:15px;margin:8px 0 0}\n    .yt08 .errorBox{background:#ffaeae;padding:6px;margin:0 0 8px;text-align:center;font-size:13px;display:none}\n    .yt08 .errorBox.on{display:block}\n    .yt08 .y8btn{display:inline-flex;cursor:pointer;text-decoration:none!important;user-select:none}\n    .yt08 .y8btn i{width:5px;height:25px;background:${YT08_S} -162px -37px}\n    .yt08 .y8btn i+b+i{background-position:-167px -37px}\n    .yt08 .y8btn b{height:20px;padding:5px 5px 0;background:url(social/youtube/2008-master.gif) repeat-x -310px -377px;color:#03c;font-size:13px}\n    .yt08 .y8btn:active b{color:#039;padding-top:6px;height:19px}\n    .yt08 .y8txt{margin:0 4px 14px}\n    .yt08 .y8txt ul{margin:6px 0 0 18px;padding:0;line-height:16px}\n    .yt08 .y8sl{text-align:center;font-size:11px}\n    .yt08 .y8sl a{text-decoration:none}\n    .yt08 .y8ft{margin:15px -8px 0;font-size:11px;line-height:13px;background:#eee;border-top:1px solid #ccc}\n    .yt08 .y8fs{display:flex;gap:4px;padding:10px}\n    .yt08 .y8fs input{flex:1;min-width:0;font-size:12px}\n    .yt08 .y8fl{border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:12px 10px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 8px;background:#fff}\n    .yt08 .y8fl div+div{border-left:1px solid #ccc;padding-left:8px}\n    .yt08 .y8fl b{display:block;color:#333;margin-bottom:2px}\n    .yt08 .y8fl a{display:block;line-height:15px}\n    .yt08 .y8cp{font-size:11px;padding:15px 0;text-align:center;background:#fff}\n  </style>`;
// Six random lowercase letters drawn on a canvas as the 2008 sign-up captcha.
function yt08Captcha(canvas) {
  const text = Array.from(
    {
      length: 6,
    },
    () => "abcdefghjkmnpqrstuvwxyz"[rint(0, 22)],
  ).join("");
  const ctx = canvas.getContext("2d");
  canvas.width = 300;
  canvas.height = 92;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 300, 92);
  ctx.font = 'italic 700 46px "Times New Roman",serif';
  ctx.textBaseline = "middle";
  [...text].forEach((ch, i) => {
    ctx.save();
    ctx.translate(26 + i * 44, 46 + rint(-8, 8));
    ctx.rotate((Math.random() - 0.5) * 0.6);
    ctx.fillStyle = "#000";
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1.8;
  for (let round = 0; round < 2; round++) {
    ctx.beginPath();
    ctx.moveTo(0, rint(20, 72));
    for (let x = 0; x <= 300; x += 20) {
      ctx.lineTo(x, 46 + Math.sin(x / 30 + round * 2) * 18 + rint(-4, 4));
    }
    ctx.stroke();
  }
  return text;
}
function yt2008Signup(key, addr, callback) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_YOUTUBE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const emailOpts = emails
    .map((email) => `<option${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`)
    .join("");
  const countries = Object.entries(window.COUNTRIES || {})
    .map(([code, [name]]) => [code, name])
    .sort((left, right) => left[1].localeCompare(right[1]));
  const countryOpts =
    '<option value="">---</option>' +
    countries.map(([code, label]) => `<option value="${code}">${escAttr(label)}</option>`).join("");
  const selectBox = (id, options) =>
    `<select id="${id}"><option value="0">---</option>${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("")}</select>`;
  const button = (id, text) => `<a class="y8btn" id="${id}"><i></i><b>${text}</b><i></i></a>`;
  const tabs = [FL_I18N.L("SPEND_EVENTS_HOME"), FL_I18N.L("WEB_AND_VIDEOS"), FL_I18N.L("WEB_AND_CHANNELS"), FL_I18N.L("WEB_AND_COMMUNITY")]
    .map((label, active) => `<div class="y8tab${active ? "" : " on"}"><i></i><a>${label}</a><i></i></div>`)
    .join("");
  const accountMenu = (title, links) =>
    `<div><b>${title}</b>${links.map((link) => `<a>${link}</a>`).join("")}</div>`;
  sList.innerHTML = `${YT08_CSS}<div class="yt08"><div class="y8mh"><div class="y8logo" id="y8home"></div>
        <div class="y8ui"><div class="y8ul"><span><b><a id="y8su">${FL_I18N.L("WEB_AND_SIGN_UP")}</a></b></span><span><a>QuickList</a> (0)</span><span><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></span><span><a id="y8si">${FL_I18N.L("WEB_AND_SIGN_IN")}</a></span></div>
        <div class="y8lg"><a>${FL_I18N.L("WEB_AND_WORLDWIDE")}</a> &nbsp;|&nbsp; <a>${FL_I18N.L("WEB_AND_ENGLISH")}</a></div></div></div>
      <div class="y8tabs">${tabs}</div>
      <div class="y8bar"><i></i><div class="y8sb"><input type="text" maxlength="128"><select><option>${FL_I18N.L("WEB_AND_VIDEOS")}</option><option>${FL_I18N.L("WEB_AND_CHANNELS")}</option></select><button class="y8sbt">${FL_I18N.L("SOCIAL_ACCOUNTS_SEARCH")}</button>
        <a class="y8up"><i></i><b>${FL_I18N.L("WEB_AND_UPLOAD")}</b><i></i></a></div><i></i></div>
      <h1>${FL_I18N.L("WEB_AND_CREATE_YOUR_YOUTUBE_ACCOUNT")}</h1>
      <div class="y8main">
        <div class="y8t">${FL_I18N.L("WEB_AND_CREATE_YOUR_YOUTUBE_ACCOUNT_2")}</div>
        <div class="y8of"><div class="y8if"><div class="errorBox" id="y8e"></div><table>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_EMAIL_ADDRESS")}</td><td><select id="y8m" style="width:100%;max-width:200px">${emailOpts}</select></td></tr>
          <tr><td class="y8l">${FL_I18N.L("BANKING_AND_PASSWORD")}</td><td><input type="password" id="y8p" maxlength="20" autocomplete="off"><div class="y8inf" style="color:#03c">${FL_I18N.L("WEB_AND_PASSWORD_STRENGTH")} <span id="y8ps"></span></div><div class="y8pw"><b id="y8pb"></b></div></td></tr>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_RE_TYPE_PASSWORD")}</td><td><input type="password" id="y8p2" maxlength="20" autocomplete="off"></td></tr>
          <tr><td class="y8l" style="padding-top:18px">${FL_I18N.L("WEB_AND_USERNAME")}</td><td style="padding-top:14px"><input type="text" id="y8u" maxlength="20" autocomplete="off" spellcheck="false"><div id="y8uc"></div>
            <div class="y8inf">${FL_I18N.L("WEB_AND_YOUR_USERNAME_CAN_ONLY_CONTAIN")}</div><a class="y8ca" id="y8chk">${FL_I18N.L("WEB_AND_CHECK_AVAILABILITY")}</a></td></tr>
          <tr><td class="y8l" style="padding-top:18px">${FL_I18N.L("WEB_AND_LOCATION")}</td><td style="padding-top:14px"><select id="y8c" style="width:100%;max-width:200px">${countryOpts}</select></td></tr>
          <tr id="y8zr"><td class="y8l">${FL_I18N.L("WEB_AND_POSTAL_CODE")}</td><td><input type="text" id="y8z" maxlength="11" autocomplete="off" style="max-width:100px"></td></tr>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_DATE_OF_BIRTH")}</td><td>${selectBox(
    "y8bm",
    [
      FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"),
      FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"),
      FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"),
      FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"),
      FL_I18N.L("SOCIAL_ACCOUNTS_MAY"),
      FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"),
      FL_I18N.L("SOCIAL_ACCOUNTS_JULY"),
      FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"),
      FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"),
      FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"),
      FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"),
      FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER"),
    ].map((label, index) => [index + 1, label]),
  )} ${selectBox(
    "y8bd",
    Array.from(
      {
        length: 31,
      },
      (label, index) => [index + 1, index + 1],
    ),
  )} ${selectBox(
    "y8by",
    Array.from(
      {
        length: 100,
      },
      (label, index) => [year - index, year - index],
    ),
  )}</td></tr>
          <tr><td class="y8l">${FL_I18N.L("WAR_AND_GENDER")}</td><td style="padding-top:6px"><label><input type="radio" name="y8g" value="m">${FL_I18N.L("WAR_AND_MALE")}</label> &nbsp; <label><input type="radio" name="y8g" value="f">${FL_I18N.L("WAR_AND_FEMALE")}</label></td></tr>
          <tr><td></td><td style="padding-top:12px"><div class="y8cap"><canvas id="y8cv"></canvas><a class="y8inf" id="y8new">${FL_I18N.L("WEB_AND_NEW_IMAGE")}</a></div></td></tr>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_WORD_VERIFICATION")}</td><td><input type="text" id="y8w" maxlength="10" autocomplete="off" spellcheck="false"><div class="y8inf">${FL_I18N.L("WEB_AND_ENTER_THE_TEXT_IN_THE")}</div></td></tr>
          <tr><td></td><td><label class="y8ck"><input type="checkbox" checked><span>&nbsp;${FL_I18N.L("WEB_AND_LET_OTHERS_FIND_MY_CHANNEL")}</span></label></td></tr>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_TERMS_OF_USE_3")}<br>${FL_I18N.L("WEB_AND_PRIVACY_POLICY_3")}</td><td><label class="y8ck"><input type="checkbox" id="y8t"><span style="padding-top:2px">${FL_I18N.L("WEB_AND_I_AGREE_TO_THE_2")} <a>${FL_I18N.L("WEB_AND_TERMS_OF_USE")}</a> and <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a>.</span></label>
            <p class="y8warn">${FL_I18N.L("WEB_AND_UPLOADING_MATERIALS_THAT_YOU_DO")}</p></td></tr>
          <tr><td></td><td style="padding:8px 4px 10px">${button("y8go", L("WEB_AND_CREATE_MY_ACCOUNT"))}</td></tr></table></div></div>
        <div class="y8txt"><div class="y8t">${FL_I18N.L("WEB_AND_JOIN_THE_LARGEST_WORLDWIDE_VIDEO")}</div><div>${FL_I18N.L("WEB_AND_SIGN_UP_NOW_TO_GET")}</div>
          <ul><li>${FL_I18N.L("WEB_AND_COMMENT_RATE_AND_MAKE_VIDEO")}</li><li>${FL_I18N.L("WEB_AND_UPLOAD_AND_SHARE_YOUR_VIDEOS")}</li><li>${FL_I18N.L("WEB_AND_SAVE_YOUR_FAVORITE_VIDEOS_TO")}</li><li>${FL_I18N.L("WEB_AND_ENTER_YOUR_VIDEOS_INTO_CONTESTS")}</li></ul></div>
        <p style="margin:0 0 6px"><strong>${FL_I18N.L("SOCIAL_ACCOUNTS_ALREADY_HAVE_AN_ACCOUNT")}</strong></p>
        <div class="y8of" id="y8lf"><div class="y8if"><div style="text-align:center;padding:4px 0"><img src="social/youtube/2008-logo-grey.png" alt="" style="width:73px;height:29px"></div><div class="errorBox" id="y8le"></div><table>
          <tr><td class="y8l">${FL_I18N.L("WEB_AND_USERNAME")}</td><td><input type="text" id="y8lu" maxlength="20" autocomplete="off" spellcheck="false"></td></tr>
          <tr><td class="y8l">${FL_I18N.L("BANKING_AND_PASSWORD")}</td><td><input type="password" id="y8lp" maxlength="128" autocomplete="off"></td></tr>
          <tr><td></td><td>${button("y8lb", L("WEB_AND_SIGN_IN"))}</td></tr>
          <tr><td colspan="2"><div class="y8sl"><a id="y8fu">${FL_I18N.L("WEB_AND_FORGOT_USERNAME")}</a>&nbsp;|&nbsp;<a id="y8fp">${FL_I18N.L("WEB_AND_FORGOT_PASSWORD")}</a>&nbsp;|&nbsp;<a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></div></td></tr></table></div></div>
        <div class="y8of"><div class="y8if" style="background:#fff;text-align:center;padding:8px 4px"><img src="social/youtube/2008-google.png" alt="Google" style="width:80px;height:31px">
          <div class="y8sl" style="margin-top:4px;font-size:12px"><a id="y8gg"><strong>${FL_I18N.L("WEB_AND_SIGN_IN_WITH_YOUR_GOOGLE")}</strong>!</a></div></div></div></div>
      <div class="y8ft"><div class="y8fs"><input type="text" maxlength="128"><select><option>${FL_I18N.L("WEB_AND_VIDEOS")}</option><option>${FL_I18N.L("WEB_AND_CHANNELS")}</option></select><button>${FL_I18N.L("SOCIAL_ACCOUNTS_SEARCH")}</button></div>
        <div class="y8fl">${accountMenu(L("WEB_AND_YOUR_ACCOUNT"), [FL_I18N.L("WEB_AND_VIDEOS"), FL_I18N.L("WEB_AND_FAVORITES"), FL_I18N.L("WEB_AND_PLAYLISTS"), FL_I18N.L("WEB_AND_INBOX"), FL_I18N.L("SPEND_EVENTS_SUBSCRIPTIONS"), "more..."])}${accountMenu(`${FL_I18N.L("COWORKER_EVENTS_HELP")} &amp; ${FL_I18N.L("WEB_AND_INFO")}`, [L("WEB_AND_HELP_RESOURCES"), L("WEB_AND_SAFETY_TIPS"), L("WEB_AND_DEVELOPER_APIS"), FL_I18N.L("HOUSING_CARS_ADVERTISING"), L("WEB_AND_COPYRIGHT_NOTICES"), L("WEB_AND_COMMUNITY_GUIDELINES")])}${accountMenu("YouTube", [L("WEB_AND_COMPANY_INFO"), "TestTube", L("WEB_AND_TERMS_OF_USE"), L("WEB_AND_PRIVACY_POLICY"), FL_I18N.L("WEB_AND_PRESS"), FL_I18N.L("SOCIAL_ACCOUNTS_CONTACT"), FL_I18N.L("SOCIAL_ACCOUNTS_BLOG"), FL_I18N.L("AVATAR_AND_JOBS")])}</div>
        <div class="y8cp">&copy; ${FL_I18N.L("WEB_AND_YOUTUBE_LLC", { YEAR: year })}</div></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  let captchaText = yt08Captcha(byId("y8cv"));
  byId("y8new").onclick = () => {
    play("choice");
    captchaText = yt08Captcha(byId("y8cv"));
  };
  byId("y8home").onclick = byId("y8su").onclick = () => {
    play("choice");
    yt2008Signup(key, addr, callback);
  };
  byId("y8si").onclick = () => {
    play("choice");
    byId("y8lf").scrollIntoView({
      block: "center",
    });
    byId("y8lu").focus();
  };
  const country = byId("y8c");
  const zipRow = byId("y8zr");
  const toggleZip = () => {
    zipRow.style.display = ["us", "gb", "ca"].includes(country.value) ? "" : "none";
  };
  country.value = COUNTRIES[state.country] ? state.country : "";
  toggleZip();
  country.onchange = toggleZip;
  const pwInput = byId("y8p");
  const strengths = [
    ["", 0, ""],
    [FL_I18N.L("WEB_AND_WEAK"), 25, "red"],
    [FL_I18N.L("WEB_AND_FAIR"), 50, "yellow"],
    [FL_I18N.L("WEB_AND_GOOD"), 75, "#6699CC"],
    [FL_I18N.L("WEB_AND_STRONG"), 100, "green"],
  ];
  pwInput.oninput = () => {
    const [value, percent, color] =
      strengths[
        (() => {
          const typed = pwInput.value;
          if (!typed) {
            return 0;
          }
          let score = typed.length >= 6 ? 1 : 0;
          if (typed.length >= 8) {
            score++;
          }
          if (/[0-9]/.test(typed) && /[a-z]/i.test(typed)) {
            score++;
          }
          if (/[^a-z0-9]/i.test(typed) || (/[a-z]/.test(typed) && /[A-Z]/.test(typed))) {
            score++;
          }
          return Math.max(1, Math.min(4, score));
        })()
      ];
    byId("y8ps").textContent = value;
    Object.assign(byId("y8pb").style, {
      width: `${percent}%`,
      background: color,
    });
  };
  pwAutofill(pwInput, [pwInput, byId("y8p2")], 20);
  pwAutofill(byId("y8lp"), [byId("y8lp")], 128);
  const nameTaken = (name) => {
    const owner = npcOwner("youtube", name);
    return (
      (owner && !owner.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "youtube" &&
          other !== key &&
          String(state.social[other].handle || "").toLowerCase() === name.toLowerCase(),
      )
    );
  };
  const showCheck = (ok, message) => {
    byId("y8uc").innerHTML = `<div class="y8ok" style="color:${ok ? "#090" : "#c00"}">${message}</div>`;
  };
  byId("y8u").oninput = () => {
    byId("y8uc").innerHTML = "";
  };
  byId("y8chk").onclick = () => {
    play("choice");
    const user = String(byId("y8u").value || "").trim();
    if (!user || !/^[A-Za-z0-9]+$/.test(user)) {
      return showCheck(false, L("WEB_AND_YOUR_USERNAME_CAN_ONLY_CONTAIN"));
    }
    if (nameTaken(user)) {
      showCheck(false, L("WEB_AND_THE_USERNAME_IS_NOT_AVAILABLE", { ESC_ATTR: escAttr(user) }));
    } else {
      showCheck(true, L("WEB_AND_USERNAME_AVAILABLE"));
    }
  };
  const showEmailErr = (message) => {
    const emailBox = byId("y8e");
    emailBox.innerHTML = message;
    emailBox.classList.add("on");
    sList.scrollTop = 0;
  };
  const showLoginMsg = (message) => {
    const loginBox = byId("y8le");
    loginBox.innerHTML = message;
    loginBox.classList.add("on");
  };
  if (!emails.length) {
    showEmailErr(L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
  }
  byId("y8fu").onclick = byId("y8fp").onclick = () => {
    play("choice");
    showLoginMsg(L("WEB_AND_WE_SENT_THE_DETAILS_TO"));
  };
  byId("y8gg").onclick = () => {
    play("choice");
    showLoginMsg(L("WEB_AND_YOU_CAN_LINK_A_GOOGLE"));
  };
  byId("y8lb").onclick = () => {
    play("choice");
    byId("y8le").classList.remove("on");
    const user = String(byId("y8lu").value || "").trim();
    const pw = byId("y8lp").value;
    if (!user || !pw) {
      return showLoginMsg(L("WEB_AND_PLEASE_ENTER_YOUR_USERNAME_AND"));
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "youtube" &&
        !state.social[other].stranger &&
        String(state.social[other].handle || "").toLowerCase() === user.toLowerCase(),
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        return showLoginMsg(L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_SUSPENDED"));
      } else {
        openSocialAccount(found);
        return;
      }
    } else {
      return showLoginMsg(L("WEB_AND_INVALID_USERNAME_OR_PASSWORD"));
    }
  };
  byId("y8go").onclick = () => {
    play("choice");
    byId("y8e").classList.remove("on");
    const email = byId("y8m").value;
    const handle = String(byId("y8u").value || "").trim();
    const pw = pwInput.value;
    const radio = sList.querySelector("input[name=y8g]:checked");
    const month = +byId("y8bm").value;
    const day = +byId("y8bd").value;
    const birthYear = +byId("y8by").value;
    const retry = () => {
      captchaText = yt08Captcha(byId("y8cv"));
      byId("y8w").value = "";
    };
    if (!email) {
      return showEmailErr(L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
    }
    if (pw.length < 6) {
      return showEmailErr(L("WEB_AND_YOUR_PASSWORD_MUST_BE_AT"));
    }
    if (pw !== byId("y8p2").value) {
      return showEmailErr(L("WEB_AND_THE_PASSWORDS_YOU_ENTERED_DO"));
    }
    if (!handle) {
      return showEmailErr(L("WEB_AND_PLEASE_ENTER_A_USERNAME"));
    }
    if (!/^[A-Za-z0-9]+$/.test(handle)) {
      return showEmailErr(L("WEB_AND_YOUR_USERNAME_CAN_ONLY_CONTAIN_2"));
    }
    if (handle.length < 3) {
      return showEmailErr(L("WEB_AND_YOUR_USERNAME_MUST_BE_AT"));
    }
    if (isBadName(handle)) {
      return showEmailErr(L("WEB_AND_THAT_USERNAME_IS_NOT_ALLOWED"));
    }
    if (nameTaken(handle)) {
      showCheck(false, L("WEB_AND_THE_USERNAME_IS_NOT_AVAILABLE", { ESC_ATTR: escAttr(handle) }));
      return showEmailErr(L("WEB_AND_THE_USERNAME_IS_NOT_AVAILABLE", { ESC_ATTR: escAttr(handle) }));
    }
    if (!country.value) {
      return showEmailErr(L("WEB_AND_PLEASE_SELECT_YOUR_LOCATION"));
    }
    if (zipRow.style.display !== "none" && !String(byId("y8z").value || "").trim()) {
      return showEmailErr(L("WEB_AND_PLEASE_ENTER_A_VALID_POSTAL"));
    }
    if (!month || !day || !birthYear || new Date(birthYear, month - 1, day).getMonth() !== month - 1) {
      return showEmailErr(L("WEB_AND_PLEASE_ENTER_A_VALID_DATE"));
    }
    if (!radio) {
      return showEmailErr(L("WEB_AND_PLEASE_SELECT_YOUR_GENDER"));
    }
    if (
      String(byId("y8w").value || "")
        .trim()
        .toLowerCase() !== captchaText
    ) {
      retry();
      return showEmailErr(L("WEB_AND_THE_CHARACTERS_YOU_ENTERED_DIDN"));
    }
    if (!byId("y8t").checked) {
      return showEmailErr(
        L("WEB_AND_SORRY_YOU_NEED_TO_AGREE"),
      );
    }
    if (year - birthYear < 13) {
      retry();
      return showEmailErr(L("WEB_AND_SORRY_YOU_ARE_NOT_ELIGIBLE"));
    }
    socialSignup(key, email, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    if (callback) {
      callback();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 2. YOUTUBE 2017 AND GOOGLE 2017 LOG-IN AND SIGN-UP PAGES
// =================================================================================================
const YT17_S = "url(social/youtube/2017-sprite.png) no-repeat";
const YT17_VIDS = [
  [
    L("WEB_AND_TREVOR_NOAH_COMPARES_SOUTH_AFRICA"),
    L("WEB_AND_THE_LATE_SHOW_WITH_STEPHEN"),
    "639,787 views",
    L("WEB_AND_16_HOURS_AGO"),
    "10:43",
  ],
  [L("WEB_AND_THIS_BEACH_HUT_HAS_A"), "colinfurze", "855,498 views", L("WEB_AND_9_HOURS_AGO"), "3:41"],
  [
    L("WEB_AND_CHRISTIAN_GUARDINO_HUMBLE_16_YEAR"),
    L("WEB_AND_AMERICA_S_GOT_TALENT"),
    "4,287,859 views",
    L("WEB_AND_1_DAY_AGO"),
    "4:40",
  ],
  [L("WEB_AND_NICEST_CAR_HORN_EVER_DIY"), L("WEB_AND_MARK_ROBER"), "2,335,118 views", L("WEB_AND_1_DAY_AGO"), "5:51"],
  [
    L("WEB_AND_DADDY_S_HOME_2_OFFICIAL"),
    L("WEB_AND_PARAMOUNT_PICTURES"),
    "115,051 views",
    L("WEB_AND_8_HOURS_AGO"),
    "2:07",
  ],
  [
    L("WEB_AND_MILEY_CYRUS_BUSKS_IN_NYC"),
    L("WEB_AND_THE_TONIGHT_SHOW_STARRING_JIMMY"),
    "1,339,120 views",
    L("WEB_AND_20_HOURS_AGO"),
    "3:44",
  ],
  [
    L("WEB_AND_KYLIE_COSMETICS_THE_VACATION_COLLECTION"),
    "jeffreestar",
    "960,322 views",
    L("WEB_AND_7_HOURS_AGO"),
    "18:30",
  ],
  [
    L("WEB_AND_DODGEBALL_IS_BACK_AND_BEN"),
    FL_I18N.L("WEB_AND_OMAZE"),
    "1,373,179 views",
    L("WEB_AND_1_DAY_AGO"),
    "4:14",
  ],
];
const YT17_CSS = `<style>\n    .yt17{background:#f1f1f1;color:#000;font:13px Roboto,Arial,sans-serif;min-height:100%}\n    .yt17 .q7mh{background:#fff;border-bottom:1px solid #e8e8e8;display:flex;align-items:center;gap:10px;padding:7px 10px 8px;height:34px}\n    .yt17 .q7gd{flex:none;width:16px;height:16px;background:${YT17_S} -322px -168px;opacity:.6}\n    .yt17 .q7logo{flex:none;width:73px;height:30px;background:${YT17_S} -178px -227px;cursor:pointer}\n    .yt17 .q7sr{flex:1;min-width:0;display:flex;height:29px}\n    .yt17 .q7sr input{flex:1;min-width:0;border:1px solid #ccc;border-right:none;box-shadow:inset 0 1px 2px #eee;font:16px Roboto,Arial,sans-serif;padding:2px 6px;outline:none}\n    .yt17 .q7sr input:focus{border-color:#1c62b9}\n    .yt17 .q7sb{flex:none;width:40px;border:1px solid #d3d3d3;border-radius:0 2px 2px 0;background:#f8f8f8;display:grid;place-items:center;cursor:pointer}\n    .yt17 .q7sb i{width:15px;height:15px;background:${YT17_S} -694px -43px;opacity:.6}\n    .yt17 .q7si{flex:none;background:#167ac6;border:1px solid #167ac6;color:#fff;border-radius:2px;font:500 11px Roboto,Arial,sans-serif;height:28px;padding:0 10px;cursor:pointer;box-shadow:0 1px 0 rgba(0,0,0,.05)}\n    .yt17 .q7si:active{background:#126db3}\n    .yt17 .q7ab{background:#fff;border-bottom:1px solid #e8e8e8;display:flex;justify-content:center;gap:24px;height:40px;box-shadow:0 1px 2px rgba(0,0,0,.1)}\n    .yt17 .q7ab a{font-size:13px;line-height:40px;color:#666;cursor:pointer;border-bottom:3px solid transparent;box-sizing:border-box}\n    .yt17 .q7ab a.on{color:#333;border-bottom-color:#e62117;font-weight:500}\n    .yt17 .q7pr{background:#fff;margin:10px 0 0;padding:15px 18px;box-shadow:0 1px 2px rgba(0,0,0,.1);display:flex;align-items:center;gap:12px}\n    .yt17 .q7pr p{margin:0;flex:1;color:#767676;font-size:13px;line-height:17px}\n    .yt17 .q7sh{background:#fff;margin:10px 0 0;padding:15px 18px 6px;box-shadow:0 1px 2px rgba(0,0,0,.1)}\n    .yt17 h2{font:500 15px/19.5px Roboto,Arial,sans-serif;color:#333;margin:0 0 10px}\n    .yt17 .q7gr{display:grid;grid-template-columns:1fr 1fr;gap:14px 10px}\n    .yt17 .q7v .q7th{position:relative;padding-bottom:56.25%;background:#000 center/cover no-repeat}\n    .yt17 .q7v .q7du{position:absolute;right:2px;bottom:2px;background:rgba(0,0,0,.8);color:#fff;font:500 11px Roboto,Arial,sans-serif;padding:0 4px;height:14px;line-height:14px;opacity:.75}\n    .yt17 .q7v b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:500 13px/16.9px Roboto,Arial,sans-serif;color:#167ac6;margin:6px 0 2px;cursor:pointer}\n    .yt17 .q7v span{display:block;font-size:11px;line-height:14.3px;color:#767676}\n    .yt17 .q7ft{padding:20px 14px 30px;text-align:center;font-size:11px;color:#767676}\n    .yt17 .q7ft a{margin:0 6px;color:#333;cursor:pointer}\n    .gg17{background:#fff;color:#404040;font:14px Arial,sans-serif;min-height:100%;padding:0 0 30px;text-align:center}\n    .gg17 .g7logo{display:block;width:112px;height:36px;margin:0 auto;padding:20px 0 15px;cursor:pointer}\n    .gg17 h1{font:300 22px 'Open Sans',Arial,sans-serif;color:#555;margin:0 0 6px}\n    .gg17 h2{font:400 16px Arial,sans-serif;color:#555;margin:0 0 15px}\n    .gg17 .g7card{background:#f7f7f7;padding:20px 25px 20px;margin:0 auto 20px;width:304px;max-width:calc(100% - 32px);box-sizing:border-box;border-radius:2px;box-shadow:0 2px 2px rgba(0,0,0,.3);text-align:left}\n    .gg17 .g7av{display:block;width:72px;height:72px;margin:0 auto 10px;border-radius:50%}\n    .gg17 .g7nm{text-align:center;font-weight:700;font-size:16px;color:#404040;margin:0}\n    .gg17 .g7em{text-align:center;font-size:14px;color:#666;margin:2px 0 4px;word-break:break-all}\n    .gg17 .g7card input[type=email],.gg17 .g7card input[type=text],.gg17 .g7card input[type=password]{display:block;width:100%;height:44px;box-sizing:border-box;margin:16px 0 0;padding:0 8px;font:16px Arial,sans-serif;color:#404040;\n      background:#fff;border:1px solid #d9d9d9;border-top-color:#c0c0c0;border-radius:1px;outline:none}\n    .gg17 .g7card input:hover{border-color:#b9b9b9 #a0a0a0 #b9b9b9 #b9b9b9}\n    .gg17 .g7card input:focus{border-color:#4d90fe;box-shadow:inset 0 1px 2px rgba(0,0,0,.3)}\n    .gg17 .g7card input.g7bad{border-color:#dd4b39}\n    .gg17 .g7err{color:#dd4b39;font-size:13px;line-height:17px;margin:6px 0 0;min-height:0}\n    .gg17 .g7btn{display:block;width:100%;height:36px;margin:16px 0 10px;border:1px solid #3079ed;border-radius:3px;background:linear-gradient(#4d90fe,#4787ed);color:#fff;font:700 13px Arial,sans-serif;cursor:pointer;text-shadow:0 1px rgba(0,0,0,.1)}\n    .gg17 .g7btn:hover{border-color:#2f5bb7;background:linear-gradient(#4d90fe,#357ae8);box-shadow:0 1px 1px rgba(0,0,0,.1)}\n    .gg17 .g7btn:active{box-shadow:inset 0 1px 2px rgba(0,0,0,.3)}\n    .gg17 .g7row{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#666}\n    .gg17 a{color:#427fed;cursor:pointer;text-decoration:none}\n    .gg17 a:hover{text-decoration:underline}\n    .gg17 .g7ca{font-size:14px;margin:0 0 30px}\n    .gg17 .g7tag{font-size:14px;color:#555;margin:0 0 10px}\n    .gg17 .g7strip{width:230px;height:17px;margin:0 auto;background:url(social/youtube/2017-logostrip.png) 0 0/230px 17px no-repeat}\n    .gg17 .g7ft{margin-top:34px;font-size:13px;color:#737373}\n    .gg17 .g7ft a{color:#737373;margin:0 8px}\n    .gs17{background:#fff;color:#333;font:13px Arial,sans-serif;min-height:100%;text-align:left}\n    .gs17 .s7hd{display:flex;align-items:center;justify-content:space-between;background:#f1f1f1;border-bottom:1px solid #e5e5e5;padding:9px 16px;height:36px}\n    .gs17 .s7hd img{width:112px;height:36px;cursor:pointer}\n    .gs17 .s7si{background:linear-gradient(#4d90fe,#4787ed);border:1px solid #3079ed;border-radius:2px;color:#fff;font:700 11px Arial,sans-serif;height:29px;padding:0 12px;cursor:pointer}\n    .gs17 .s7mn{padding:18px 16px 40px;max-width:420px;margin:0 auto}\n    .gs17 h1{font:400 18px/24px Arial,sans-serif;color:#555;margin:0 0 16px}\n    .gs17 .s7f{margin:0 0 16px}\n    .gs17 .s7f>strong,.gs17 .s7f>label>strong{display:block;font:700 13px Arial,sans-serif;color:#222;margin:0 0 6px}\n    .gs17 .s7two{display:flex;gap:10px}\n    .gs17 .s7two>*{flex:1;min-width:0}\n    .gs17 input[type=text],.gs17 input[type=password],.gs17 input[type=tel]{display:block;width:100%;height:37px;box-sizing:border-box;padding:0 8px;font:15px Arial,sans-serif;color:#000;background:#fff;\n      border:1px solid #d9d9d9;border-top-color:#c0c0c0;border-radius:1px;outline:none}\n    .gs17 input:hover{border-color:#b9b9b9 #a0a0a0 #b9b9b9 #b9b9b9;box-shadow:inset 0 1px 2px rgba(0,0,0,.1)}\n    .gs17 input:focus{border-color:#4d90fe;box-shadow:inset 0 1px 2px rgba(0,0,0,.3)}\n    .gs17 .s7bad input,.gs17 .s7bad select,.gs17 input.s7bad{border-color:#dd4b39!important}\n    .gs17 .s7gm{position:relative}\n    .gs17 .s7gm input{padding-right:84px}\n    .gs17 .s7gm span{position:absolute;right:8px;top:12px;font-size:13px;color:#999;pointer-events:none}\n    .gs17 select{display:block;width:100%;height:37px;box-sizing:border-box;border:1px solid #dcdcdc;border-radius:2px;padding:0 24px 0 8px;font:700 11px Arial,sans-serif;color:#444;\n      -webkit-appearance:none;appearance:none;background:url(social/youtube/2017-select-arrow.png) right 10px center no-repeat,linear-gradient(#f5f5f5,#f1f1f1);cursor:pointer;outline:none}\n    .gs17 select:hover{border-color:#c6c6c6;box-shadow:0 1px 1px rgba(0,0,0,.1)}\n    .gs17 select:focus{border-color:#4d90fe}\n    .gs17 .s7bday{display:flex;gap:10px}\n    .gs17 .s7bday select{flex:1.4}\n    .gs17 .s7bday input{flex:1}\n    .gs17 .s7link{display:inline-block;margin-top:8px;color:#15c;cursor:pointer;font-size:13px}\n    .gs17 .s7err{color:#dd4b39;font-size:13px;line-height:17px;margin:6px 0 0}\n    .gs17 .s7err:empty{display:none}\n    .gs17 .s7tos{display:flex;gap:8px;align-items:flex-start;line-height:17px;margin:4px 0 0}\n    .gs17 .s7tos input{margin:1px 0 0;flex:none;width:15px;height:15px}\n    .gs17 .s7tos a{color:#15c}\n    .gs17 .s7go{display:block;width:100%;height:37px;margin:20px 0 0;border:1px solid #3079ed;border-radius:2px;background:linear-gradient(#4d90fe,#4787ed);color:#fff;font:700 11px Arial,sans-serif;cursor:pointer}\n    .gs17 .s7go:hover{border-color:#2f5bb7;background:linear-gradient(#4d90fe,#357ae8)}\n    .gs17 .s7lm{margin-top:14px;color:#999;font-size:13px;line-height:17px}\n    .gs17 .s7lm a{color:#15c}\n    .gs17 .s7sd{text-align:center;border-top:1px solid #e5e5e5;margin-top:28px;padding-top:24px}\n    .gs17 .s7sd h2{font:300 20px/24px 'Open Sans',Arial,sans-serif;color:#737373;margin:0 0 15px}\n    .gs17 .s7sd p{color:#999;font-size:13px;line-height:17px;margin:0 0 14px}\n    .gs17 .s7ft{border-top:1px solid #e5e5e5;padding:16px;font-size:13px;color:#666;text-align:center}\n    .gs17 .s7ft a{color:#666;margin:0 8px}\n  </style>`;
function yt2017Home(key, addr, callback) {
  sTitle.textContent = FL_I18N.L("WEB_AND_YOUTUBE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${YT17_CSS}<div class="yt17"><div class="q7mh"><i class="q7gd"></i><div class="q7logo" id="q7home"></div>
        <div class="q7sr"><input type="text" placeholder="Search" maxlength="128"><span class="q7sb"><i></i></span></div><button class="q7si" id="q7si">${FL_I18N.L("WEB_AND_SIGN_IN_2")}</button></div>
      <div class="q7ab"><a class="on">${FL_I18N.L("SPEND_EVENTS_HOME")}</a><a>${FL_I18N.L("WEB_AND_TRENDING")}</a></div>
      <div class="q7pr"><p>${FL_I18N.L("WEB_AND_SIGN_IN_NOW_TO_SEE")}</p><button class="q7si" id="q7si2">${FL_I18N.L("WEB_AND_SIGN_IN_2")}</button></div>
      <div class="q7sh"><h2>${FL_I18N.L("WEB_AND_TRENDING")}</h2><div class="q7gr">${YT17_VIDS.map(([label, title, kind, icon, note], index) => `<div class="q7v"><div class="q7th" style="background-image:url(social/youtube/2017-t${index + 1}.jpg)"><span class="q7du">${note}</span></div>\n        <b title="${escAttr(label)}">${escAttr(label)}</b><span>${escAttr(title)}</span><span>${kind} &middot; ${icon}</span></div>`).join("")}</div></div>
      <div class="q7ft"><a>${FL_I18N.L("SOCIAL_ACCOUNTS_ABOUT")}</a><a>${FL_I18N.L("WEB_AND_PRESS")}</a><a>${FL_I18N.L("WEB_AND_COPYRIGHT")}</a><a>${FL_I18N.L("WEB_AND_CREATORS")}</a><a>${FL_I18N.L("WEB_AND_ADVERTISE")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_DEVELOPERS")}</a><a>+YouTube</a><div style="margin-top:10px"><a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a>${FL_I18N.L("NAME_FAMILY_PRIVACY")}</a><a>${FL_I18N.L("WEB_AND_POLICY")} &amp; ${FL_I18N.L("SOCIAL_ACCOUNTS_SAFETY")}</a><a>${FL_I18N.L("WEB_AND_SEND_FEEDBACK")}</a></div></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const onLogin = () => {
    play("choice");
    gg2017Login(key, addr, callback);
  };
  byId("q7si").onclick = byId("q7si2").onclick = onLogin;
  sList.querySelectorAll(".q7v b,.q7th").forEach((btn) => (btn.onclick = onLogin));
  byId("q7home").onclick = () => {
    play("choice");
    sList.scrollTop = 0;
  };
  screen.classList.add("open");
}
const ytGKey = (email) =>
  Object.keys(state.social).find(
    (socKey) =>
      socBase(socKey) === "youtube" &&
      !state.social[socKey].stranger &&
      String(state.social[socKey].email || "").toLowerCase() === email,
  );
function gg2017Login(key, addr, callback, email) {
  sTitle.textContent = FL_I18N.L("WEB_AND_YOUTUBE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => (email ? gg2017Login(key, addr, callback) : yt2017Home(key, addr, callback));
  const socKey = email && ytGKey(email);
  const handleText = socKey ? showHandle(socKey) : "";
  const emailOpts = (state.emails || [])
    .filter((mail) => !mail.hacked)
    .map((mail) => `<option value="${escAttr(mail.addr)}">`)
    .join("");
  sList.innerHTML = `${YT17_CSS + `<div class="gg17"><img class="g7logo" id="g7home" src="social/youtube/2017-google-logo.png" alt="Google"><h1>${FL_I18N.L("WEB_AND_ONE_ACCOUNT_ALL_OF_GOOGLE")}</h1><h2>${FL_I18N.L("WEB_AND_SIGN_IN_TO_CONTINUE_TO")}</h2>
      <div class="g7card"><img class="g7av" src="social/youtube/2017-avatar.png" alt="">` + (email ? `<p class="g7nm">${escAttr(handleText)}</p><p class="g7em">${escAttr(email)}</p>
          <input type="password" id="g7p" placeholder="Password" maxlength="128" autocomplete="off"><div class="g7err" id="g7e"></div>
          <button class="g7btn" id="g7go">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</button><div class="g7row"><label><input type="checkbox" checked style="vertical-align:-2px"> ${FL_I18N.L("WEB_AND_STAY_SIGNED_IN")}</label><a id="g7fg">${FL_I18N.L("WEB_AND_FORGOT_PASSWORD_2")}</a></div>` : `<input type="email" id="g7m" placeholder="Email or phone" maxlength="128" autocomplete="off" spellcheck="false" list="g7ml" value="${escAttr(addr || "")}"><datalist id="g7ml">${emailOpts}</datalist><div class="g7err" id="g7e"></div>
          <button class="g7btn" id="g7go">${FL_I18N.L("MONEY_AND_NEXT")}</button><div style="text-align:right"><a id="g7fg">${FL_I18N.L("WEB_AND_FIND_MY_ACCOUNT")}</a></div>`)}</div><div class="g7ca">${email ? `<a id="g7sw">${FL_I18N.L("WEB_AND_SIGN_IN_WITH_A_DIFFERENT")}</a>` : `<a id="g7ca">${FL_I18N.L("WEB_AND_CREATE_ACCOUNT")}</a>`}</div>
      <div class="g7tag">${FL_I18N.L("WEB_AND_ONE_GOOGLE_ACCOUNT_FOR_EVERYTHING")}</div><div class="g7strip"></div>
      <div class="g7ft"><a>${FL_I18N.L("WEB_AND_ABOUT_GOOGLE")}</a><a>${FL_I18N.L("NAME_FAMILY_PRIVACY")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const emailErr = byId("g7e");
  const showEmailErr = (box, msg) => {
    box.classList.add("g7bad");
    emailErr.textContent = msg;
  };
  byId("g7home").onclick = () => {
    play("choice");
    yt2017Home(key, addr, callback);
  };
  if (!email) {
    const emailField = byId("g7m");
    byId("g7ca").onclick = () => {
      play("choice");
      gs2017Signup(key, addr, callback);
    };
    byId("g7fg").onclick = () => {
      play("choice");
      showEmailErr(emailField, L("WEB_AND_ENTER_THE_EMAIL_ADDRESS_ON"));
    };
    byId("g7go").onclick = () => {
      play("choice");
      emailField.classList.remove("g7bad");
      emailErr.textContent = "";
      const mail = String(emailField.value || "")
        .trim()
        .toLowerCase();
      if (mail) {
        if (ytGKey(mail)) {
          gg2017Login(key, addr, callback, mail);
          return;
        } else {
          return showEmailErr(emailField, L("WEB_AND_SORRY_GOOGLE_DOESN_T_RECOGNIZE"));
        }
      } else {
        return showEmailErr(emailField, L("WEB_AND_ENTER_YOUR_EMAIL"));
      }
    };
    return screen.classList.add("open");
  }
  const pwField = byId("g7p");
  pwAutofill(pwField, [pwField], 128);
  byId("g7sw").onclick = () => {
    play("choice");
    gg2017Login(key, addr, callback);
  };
  byId("g7fg").onclick = () => {
    play("choice");
    showEmailErr(pwField, L("WEB_AND_WE_SENT_A_RECOVERY_LINK"));
  };
  byId("g7go").onclick = () => {
    play("choice");
    pwField.classList.remove("g7bad");
    emailErr.textContent = "";
    if (pwField.value) {
      if (pwOf(socKey) !== pwField.value) {
        return showEmailErr(pwField, L("WEB_AND_THE_EMAIL_AND_PASSWORD_YOU"));
      } else if (state.social[socKey].banned) {
        return showEmailErr(pwField, L("SOCIAL_ACCOUNTS_THIS_ACCOUNT_HAS_BEEN_DISABLED"));
      } else {
        openSocialAccount(socKey);
        return;
      }
    } else {
      return showEmailErr(pwField, L("WEB_AND_ENTER_YOUR_PASSWORD"));
    }
  };
  screen.classList.add("open");
}
function gs2017Signup(key, addr, callback, isNew = false) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_YOUTUBE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => gg2017Login(key, addr, callback);
  const emailOpts = emails
    .map(
      (email) =>
        `<option value="${escAttr(email.addr)}"${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`,
    )
    .join("");
  const countries = Object.entries(window.COUNTRIES || {})
    .map(([code, [name]]) => [code, name])
    .sort((left, right) => left[1].localeCompare(right[1]));
  const field = (id, label, hint) =>
    `<div class="s7f" id="${id}F"><strong>${label}</strong>${hint}<div class="s7err" id="${id}E"></div></div>`;
  sList.innerHTML =
    YT17_CSS +
    `<div class="gs17"><div class="s7hd"><img id="s7home" src="social/youtube/2017-google-logo.png" alt="Google"><button class="s7si" id="s7si">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</button></div>
      <div class="s7mn"><h1>${FL_I18N.L("WEB_AND_CREATE_YOUR_GOOGLE_ACCOUNT")}</h1>` +
    field(
      "s7n",
      FL_I18N.L("WAR_AND_NAME"),
      '<div class="s7two"><input type="text" id="s7fn" placeholder="First" maxlength="40" autocomplete="off"><input type="text" id="s7ln" placeholder="Last" maxlength="40" autocomplete="off"></div>',
    ) +
    (isNew
      ? field(
          "s7u",
          L("WEB_AND_YOUR_CURRENT_EMAIL_ADDRESS"),
          `<select id="s7cm" style="font:13px Arial,sans-serif;color:#000">${emailOpts}</select><a class="s7link" id="s7sw">${FL_I18N.L("WEB_AND_I_PREFER_TO_CREATE_A")}</a>`,
        )
      : field(
          "s7u",
          L("WEB_AND_CHOOSE_YOUR_USERNAME"),
          `<div class="s7gm"><input type="text" id="s7gu" maxlength="30" autocomplete="off" spellcheck="false"><span>@gmail.com</span></div><a class="s7link" id="s7sw">${FL_I18N.L("WEB_AND_I_PREFER_TO_USE_MY")}</a>`,
        )) +
    field(
      "s7p",
      L("WEB_AND_CREATE_A_PASSWORD"),
      '<input type="password" id="s7p1" maxlength="100" autocomplete="off">',
    ) +
    field(
      "s7p2",
      L("WEB_AND_CONFIRM_YOUR_PASSWORD"),
      '<input type="password" id="s7p2i" maxlength="100" autocomplete="off">',
    ) +
    field(
      "s7b",
      FL_I18N.L("KID_EVENTS_BIRTHDAY"),
      `<div class="s7bday"><select id="s7bm"><option value="">${FL_I18N.L("WEB_AND_MONTH")}</option>${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, index) => `<option value="${index + 1}">${label}</option>`).join("")}</select>
        <input type="text" id="s7bd" placeholder="Day" maxlength="2" inputmode="numeric"><input type="text" id="s7by" placeholder="Year" maxlength="4" inputmode="numeric"></div>`,
    ) +
    field(
      "s7g",
      FL_I18N.L("WAR_AND_GENDER_2"),
      `<select id="s7gs"><option value="">${FL_I18N.L("WEB_AND_I_AM")}</option><option value="f">${FL_I18N.L("WAR_AND_FEMALE")}</option><option value="m">${FL_I18N.L("WAR_AND_MALE")}</option><option value="o">${FL_I18N.L("WEB_AND_OTHER")}</option><option value="n">${FL_I18N.L("WEB_AND_RATHER_NOT_SAY")}</option></select>`,
    ) +
    field("s7ph", L("WEB_AND_MOBILE_PHONE"), '<input type="tel" id="s7pn" maxlength="20" autocomplete="off">') +
    (isNew
      ? ""
      : field(
          "s7re",
          L("WEB_AND_YOUR_CURRENT_EMAIL_ADDRESS"),
          `<select id="s7rm" style="font:13px Arial,sans-serif;color:#000"><option value=""></option>${emailOpts}</select>`,
        )) +
    field(
      "s7l",
      FL_I18N.L("WEB_AND_LOCATION_2"),
      `<select id="s7lc" style="font:13px Arial,sans-serif;color:#000">${countries.map(([code, label]) => `<option value="${code}"${code === state.country ? " selected" : ""}>${escAttr(label)}</option>`).join("")}</select>`,
    ) +
    `<div class="s7f" id="s7tF"><label class="s7tos"><input type="checkbox" id="s7t"><span>${FL_I18N.L("WEB_AND_I_AGREE_TO_THE_GOOGLE")} <a>${FL_I18N.L("AUTH_TERMS_OF_SERVICE")}</a> and <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a></span></label><div class="s7err" id="s7tE"></div></div>
      <button class="s7go" id="s7go">${FL_I18N.L("WEB_AND_NEXT_STEP")}</button><div class="s7lm"><a>${FL_I18N.L("WEB_AND_LEARN_MORE_2")}</a> ${FL_I18N.L("WEB_AND_ABOUT_WHY_WE_ASK_FOR")}</div>
      <div class="s7sd"><h2>${FL_I18N.L("WEB_AND_ONE_ACCOUNT_IS_ALL_YOU")}</h2><p>${FL_I18N.L("WEB_AND_ONE_FREE_ACCOUNT_GETS_YOU")}</p><div class="g7strip" style="width:230px;height:17px;margin:0 auto 22px;background:url(social/youtube/2017-logostrip.png) 0 0/230px 17px no-repeat"></div>
        <h2>${FL_I18N.L("WEB_AND_TAKE_IT_ALL_WITH_YOU")}</h2><p>${FL_I18N.L("WEB_AND_SWITCH_BETWEEN_DEVICES_AND_PICK")}</p></div></div>
      <div class="s7ft"><a>${FL_I18N.L("EMAIL_POOL_GOOGLE")}</a><a>${FL_I18N.L("NAME_FAMILY_PRIVACY")} &amp; ${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  let firstBad = null;
  const markBad = (id, msg) => {
    byId(`${id}F`).classList.add("s7bad");
    byId(`${id}E`).textContent = msg;
    firstBad ||= byId(`${id}F`);
    return true;
  };
  byId("s7home").onclick = () => {
    play("choice");
    yt2017Home(key, addr, callback);
  };
  byId("s7si").onclick = () => {
    play("choice");
    gg2017Login(key, addr, callback);
  };
  byId("s7sw").onclick = () => {
    play("choice");
    gs2017Signup(key, addr, callback, !isNew);
  };
  pwAutofill(byId("s7p1"), [byId("s7p1"), byId("s7p2i")], 100);
  if (isNew && !emails.length) {
    markBad("s7u", L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
  }
  byId("s7go").onclick = () => {
    play("choice");
    sList.querySelectorAll(".s7f").forEach((row) => {
      row.classList.remove("s7bad");
      const errEl = row.querySelector(".s7err");
      if (errEl) {
        errEl.textContent = "";
      }
    });
    firstBad = null;
    const first = String(byId("s7fn").value || "").trim();
    const last = String(byId("s7ln").value || "").trim();
    const pw = byId("s7p1").value;
    const month = +byId("s7bm").value;
    const day = +String(byId("s7bd").value).trim();
    const birthYear = +String(byId("s7by").value).trim();
    const gender = byId("s7gs").value;
    const user = isNew
      ? ""
      : String(byId("s7gu").value || "")
          .trim()
          .toLowerCase();
    const email = `${user}@gmail.com`;
    if (first && last) {
      if (isBadName(first) || isBadName(last)) {
        markBad("s7n", L("WEB_AND_ARE_YOU_SURE_YOU_ENTERED"));
      }
    } else {
      markBad("s7n", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    }
    if (isNew) {
      if (!byId("s7cm").value) {
        markBad("s7u", L("SOCIAL_ACCOUNTS_YOU_NEED_AN_EMAIL_ADDRESS"));
      }
    } else if (user) {
      if (/^[a-z0-9.]+$/.test(user)) {
        if (user.length < 6 || user.length > 30) {
          markBad("s7u", L("WEB_AND_PLEASE_USE_BETWEEN_6_AND"));
        } else if (isBadName(user)) {
          markBad("s7u", L("WEB_AND_THAT_USERNAME_ISN_T_ALLOWED"));
        } else if (
          (state.emails || []).some((mailAddr) => mailAddr.addr === email) ||
          emailClaimed("gmail", user, "gmail.com")
        ) {
          markBad("s7u", L("WEB_AND_SOMEONE_ALREADY_HAS_THAT_USERNAME"));
        }
      } else {
        markBad("s7u", L("WEB_AND_PLEASE_USE_ONLY_LETTERS_A"));
      }
    } else {
      markBad("s7u", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    }
    if (pw) {
      if (pw.length < 8) {
        markBad("s7p", L("WEB_AND_SHORT_PASSWORDS_ARE_EASY_TO"));
      }
    } else {
      markBad("s7p", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    }
    if (pw && !byId("s7p2i").value) {
      markBad("s7p2", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    } else if (pw && pw !== byId("s7p2i").value) {
      markBad("s7p2", L("WEB_AND_THESE_PASSWORDS_DON_T_MATCH"));
    }
    if (month && day && birthYear) {
      if (
        birthYear < 1000 ||
        new Date(birthYear, month - 1, day).getMonth() !== month - 1 ||
        birthYear > year
      ) {
        markBad("s7b", L("WEB_AND_HMM_THE_DATE_DOESN_T"));
      }
    } else {
      markBad("s7b", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    }
    if (!gender) {
      markBad("s7g", L("WEB_AND_YOU_CAN_T_LEAVE_THIS"));
    }
    if (!byId("s7t").checked) {
      markBad("s7t", L("WEB_AND_IN_ORDER_TO_PROCEED_YOU"));
    }
    if (firstBad) {
      return firstBad.scrollIntoView({
        block: "center",
      });
    }
    if (year - birthYear < 13) {
      return (
        markBad("s7b", L("WEB_AND_SORRY_YOU_DON_T_MEET")) &&
        firstBad.scrollIntoView({
          block: "center",
        })
      );
    }
    let chosen = isNew ? byId("s7cm").value : email;
    if (!isNew) {
      (state.emails ||= []).push({
        prov: "gmail",
        addr: email,
        made: year,
        inbox: [],
        pw: pw,
        pwY: year,
      });
      mailTo(email, FL_I18N.L("RELATIONSHIPS_AND_GMAIL"), L("WEB_AND_WELCOME_TO_GMAIL"), L("WEB_AND_YOUR_NEW_ADDRESS_IS_READY", { EMAIL: email }));
      say(L("WEB_AND_I_MADE_A_NEW_EMAIL", { EMAIL: email }));
    }
    const handle = cleanHandle(`${first}${last}`) || "user";
    const owner = npcOwner("youtube", handle);
    const available =
      handle.length >= 3 &&
      (!owner || owner.sold) &&
      !Object.keys(state.social).some(
        (other) => socBase(other) === "youtube" && other !== key && state.social[other].handle === handle,
      )
        ? handle
        : `${handle.slice(0, 11)}${rint(1, 9999)}`;
    socialSignup(key, chosen, available);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = year;
      account.handle = available;
    }
    if (callback) {
      callback();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 3. XBOX 2011 SIGN-UP PAGES
// =================================================================================================
const XB11_CSS =
  "<style>\n    .xb11{background:#f7f7f7;color:#434347;font:12px 'Segoe UI',Arial,sans-serif;min-height:100%;padding-bottom:14px}\n    .xb11 *{font-family:'Segoe UI',Arial,sans-serif}\n    .xb11 .y1tp{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;background:linear-gradient(#fff,#f1f1f1);border-bottom:1px solid #e3e3e3}\n    .xb11 .y1tp span{color:#848589;font-size:11px;white-space:nowrap}\n    .xb11 .y1sr{display:flex;align-items:center;gap:3px;min-width:0}\n    .xb11 .y1sr select{height:20px;font-size:10px;color:#848589;border:1px solid #ccc;background:#fff;max-width:88px}\n    .xb11 .y1sr input{height:20px;width:84px;border:1px solid #ccc;font-size:11px;padding:0 4px;box-sizing:border-box;color:#333;background:#fff;min-width:0}\n    .xb11 .y1sr i{display:block;width:26px;height:22px;background:url(social/xbox/2011-icons.png) -6px -26px no-repeat}\n    .xb11 .y1hd{display:flex;align-items:center;justify-content:space-between;padding:12px 8px 10px;background:#fff}\n    .xb11 .y1hd img{width:110px;height:auto}\n    .xb11 .y1jn{display:flex;align-items:center;gap:6px}\n    .xb11 .y1jn div{text-align:right}\n    .xb11 .y1jn b{display:flex;align-items:center;justify-content:flex-end;gap:5px;color:#848589;font-size:13px}\n    .xb11 .y1jn b i{display:inline-block;width:84px;height:14px;background:url(social/xbox/2011-xbl.png) right center/contain no-repeat}\n    .xb11 .y1jn a{color:#77bb44;font-weight:700;font-size:11px;cursor:pointer}\n    .xb11 .y1jn span{color:#bdbec1;font-size:11px;margin:0 4px}\n    .xb11 .y1jn img{width:50px;height:50px}\n    .xb11 .y1nv{display:flex;flex-wrap:wrap;background:#77bb44}\n    .xb11 .y1nv a{flex:1 1 auto;color:#fff;font:400 11px Arial,sans-serif;text-align:center;padding:5px 4px;cursor:pointer;white-space:nowrap}\n    .xb11 .y1nv a.y1kn{background:#5b2d8e;flex-basis:100%}\n    .xb11 .y1hero{position:relative;background:#222}\n    .xb11 .y1hero img{display:block;width:100%;height:auto}\n    .xb11 .y1hero h3{position:absolute;left:3%;top:6%;margin:0;font:300 15px/1.15 'Segoe UI Light','Segoe UI',Arial,sans-serif;max-width:40%}\n    .xb11 .y1bar{display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.76);padding:6px 8px}\n    .xb11 .y1bar a{color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;gap:5px;cursor:pointer}\n    .xb11 .y1bar a i{display:inline-block;width:19px;height:19px;background:url(social/xbox/2011-arrowR.png) 0 0 no-repeat;transform:scale(.8)}\n    .xb11 .y1pg{display:flex;gap:4px}\n    .xb11 .y1pg b{width:19px;height:19px;border-radius:50%;border:1px solid #fff;color:#fff;font-size:10px;display:grid;place-items:center;cursor:pointer}\n    .xb11 .y1pg b.y1on{background:#fff;color:#000}\n    .xb11 .y1ts{display:grid;grid-template-columns:1fr 1fr;gap:10px 8px;padding:12px 8px 4px}\n    .xb11 .y1t img{display:block;width:100%;height:94px;object-fit:cover;object-position:center top}\n    .xb11 .y1t h4{font:400 15px 'Segoe UI',Arial,sans-serif;color:#434347;margin:8px 0 4px}\n    .xb11 .y1t p{font-size:10.5px;color:#434347;margin:0 0 6px;line-height:1.35}\n    .xb11 .y1t a{color:#77bb44;font:700 11px Arial,sans-serif;cursor:pointer}\n    .xb11 .y1t{border-bottom:2px solid #d4d4d4;padding-bottom:8px}\n    .xb11 .y1fl{display:flex;flex-wrap:wrap;gap:4px 0;padding:12px 8px 0;border-top:1px solid #d4d4d4;margin-top:12px}\n    .xb11 .y1fl a{color:#848589;font-size:11px;padding:0 8px;border-left:1px solid #d4d4d4;cursor:pointer}\n    .xb11 .y1fl a:first-child{border-left:0;padding-left:0}\n    .xb11 .y1lg{display:flex;justify-content:space-between;align-items:flex-end;gap:8px;padding:12px 8px 0;margin-top:12px;border-top:1px solid #e3e3e3}\n    .xb11 .y1lg .y1fl{border:0;margin:0;padding:0}\n    .xb11 .y1lg .y1fl a{font-size:10px}\n    .xb11 .y1ms{text-align:right;font-size:9px;color:#848589;white-space:nowrap}\n    .xb11 .y1ms i{display:block;width:99px;height:18px;background:url(social/xbox/2011-ms.png) no-repeat;margin-left:auto}\n    .xb11 .y1pn{background:#fff;border:1px solid #ddd;margin:12px 8px 0;box-shadow:0 1px 3px rgba(0,0,0,.08)}\n    .xb11 .y1ph{padding:12px 14px 4px;font:300 22px 'Segoe UI Light','Segoe UI',Arial,sans-serif;color:#434347}\n    .xb11 .y1pb{padding:4px 14px 16px}\n    .xb11 .y1pb label{display:block;font-size:12px;color:#434347;margin:10px 0 3px}\n    .xb11 .y1pb input,.xb11 .y1pb select{width:100%;height:26px;border:1px solid #bbb;font-size:12px;padding:0 5px;box-sizing:border-box;color:#000;background:#fff}\n    .xb11 .y1hint{color:#848589;font-size:11px;margin-top:3px}\n    .xb11 .y1btn{margin-top:12px;font:700 12px 'Segoe UI',Arial,sans-serif;padding:6px 16px;background:#77bb44;border:0;color:#fff;cursor:pointer}\n    .xb11 .y1btn.y1gry{background:#848589}\n    .xb11 .y1w{color:#d23;font-size:11px;min-height:15px;margin-top:6px}\n    .xb11 .y1ln{color:#77bb44;font-weight:700;cursor:pointer}\n  </style>";
const XB11_HERO = [
  ["h1", `${FL_I18N.L("WEB_AND_INTRODUCING")}<br>${FL_I18N.L("WEB_AND_CALL_OF_DUTY_ELITE")}<br>${FL_I18N.L("WEB_AND_WATCH_THE_DEBUT")}<br>${FL_I18N.L("WEB_AND_TRAILER_NOW")}`, "#434347"],
  ["h2", `${FL_I18N.L("WEB_AND_WATCH_THE_NEW")}<br>${FL_I18N.L("WEB_AND_CAMPAIGN_TRAILER")}`, "#fff"],
  ["h3", `${FL_I18N.L("WEB_AND_THE_COUNTDOWN_TO_THE")}<br>${FL_I18N.L("WEB_AND_FUTURE_OF_ENTERTAINMENT")}<br>${FL_I18N.L("WEB_AND_STARTS_NOW")}`, "#fff"],
  ["h4", `${FL_I18N.L("WEB_AND_MUST_HAVE_GAMES")}<br>${FL_I18N.L("WEB_AND_FOR_XBOX_LIVE_ON")}<br>${FL_I18N.L("WEB_AND_WINDOWS_PHONE")}`, "#434347"],
];
function xbox2011Shell(body) {
  return `${XB11_CSS}<div class="xb11"><div class="y1tp"><span>${FL_I18N.L("MY_JOB_UNITED_STATES")} &nbsp;•&nbsp; ${FL_I18N.L("SOCIAL_ACCOUNTS_SUPPORT")}</span><div class="y1sr"><select><option>${FL_I18N.L("WEB_AND_SEARCH_SITE")}</option><option>${FL_I18N.L("WEB_AND_SEARCH_GAMES_MARKETPLACE")}</option><option>${FL_I18N.L("WEB_AND_SEARCH_SUPPORT")}</option><option>${FL_I18N.L("WEB_AND_SEARCH_FORUMS")}</option></select><input><i></i></div></div>
      <div class="y1hd"><img src="social/xbox/2011-logo.png" alt="Xbox"><div class="y1jn"><div><b>${FL_I18N.L("WEB_AND_FREE")} <i></i></b><a id="y1jo">${FL_I18N.L("WEB_AND_JOIN_NOW")}</a><span>|</span><a id="y1si">${FL_I18N.L("WEB_AND_SIGN_IN")}</a></div><img src="social/xbox/2011-head.png" alt=""></div></div>
      <div class="y1nv"><a>${FL_I18N.L("WEB_AND_XBOX_360_ACCESSORIES")}</a><a>${FL_I18N.L("WEB_AND_XBOX_LIVE_2")}</a><a>${FL_I18N.L("WEB_AND_GAMES_MARKETPLACE")}</a><a>${FL_I18N.L("WEB_AND_COMMUNITY")}</a><a>${FL_I18N.L("WEB_AND_MY_XBOX")}</a><a class="y1kn">${FL_I18N.L("WEB_AND_KINECT")}</a></div>
      ${body}
      <div class="y1fl"><a>${FL_I18N.L("SOCIAL_ACCOUNTS_SUPPORT")}</a><a>${FL_I18N.L("WEB_AND_PRESS")}</a><a>${FL_I18N.L("WEB_AND_FOR_DEVELOPERS")}</a><a>${FL_I18N.L("WEB_AND_GAMES_FOR_WINDOWS")}</a><a>${FL_I18N.L("AVATAR_AND_JOBS")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_FEEDBACK")}</a></div>
      <div class="y1lg"><div class="y1fl"><a>${FL_I18N.L("WEB_AND_PRIVACY_STATEMENT")}</a><a>${FL_I18N.L("WEB_AND_XBOX_COM_TERMS_OF_USE")}</a><a>${FL_I18N.L("WEB_AND_CODE_OF_CONDUCT")}</a><a>${FL_I18N.L("WEB_AND_ABOUT_OUR_ADS")}</a></div><div class="y1ms"><i></i>&copy; 2011 Microsoft</div></div></div>`;
}
function xbox2011Wire(key, addr, callback) {
  const byId = (id) => document.getElementById(id);
  byId("y1si").onclick = () => {
    play("choice");
    xbox2011LiveId(key, addr, callback, "in");
  };
  byId("y1jo").onclick = () => {
    play("choice");
    xbox2011LiveId(key, addr, callback, "up");
  };
}
function xbox2011Home(key, addr, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = xbox2011Shell(
    `<div class="y1hero"><img id="y1img" src="social/xbox/2011-h1.jpg" alt=""><h3 id="y1ttl"></h3>
        <div class="y1bar"><a>${FL_I18N.L("WEB_AND_LEARN_MORE_2")} <i></i></a><div class="y1pg">${XB11_HERO.map((item, index) => `<b data-h="${index}">${index + 1}</b>`).join("")}</div></div></div>
      <div class="y1ts">${[
      ["t1", L("WEB_AND_XBOX_E3"), L("WEB_AND_FOLLOW_ALL_OF_THE_COVERAGE"), L("WEB_AND_LEARN_MORE")],
      [
        "t2",
        L("WEB_AND_ESPN_ON_XBOX_LIVE"),
        L("WEB_AND_TAKE_YOUR_LOVE_OF_SPORTS"),
        L("WEB_AND_LEARN_MORE_2"),
      ],
      [
        "t3",
        L("WEB_AND_HOMEFRONT_MAP_PACK"),
        L("WEB_AND_THE_FIRE_SALE_MAP_PACK"),
        L("WEB_AND_LEARN_MORE_2"),
      ],
      ["t4", FL_I18N.L("WEB_AND_KINECT_2"), L("WEB_AND_NO_GADGETS_NO_GIZMOS_JUST"), L("WEB_AND_LEARN_MORE")],
    ]
      .map(
        ([tileKey, index, title, color]) =>
          `<div class="y1t"><img src="social/xbox/2011-${tileKey}.jpg" alt=""><h4>${index}</h4><p>${title}</p><a>${color}</a></div>`,
      )
      .join("")}</div>`,
  );
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  let current = 0;
  const setHero = (index) => {
    current = index;
    const [file, title, color] = XB11_HERO[index];
    byId("y1img").src = `social/xbox/2011-${file}.jpg`;
    byId("y1ttl").innerHTML = title;
    byId("y1ttl").style.color = color;
    sList
      .querySelectorAll("[data-h]")
      .forEach((tile) => tile.classList.toggle("y1on", +tile.dataset.h === index));
  };
  sList.querySelectorAll("[data-h]").forEach(
    (btn) =>
      (btn.onclick = () => {
        play("choice");
        setHero(+btn.dataset.h);
      }),
  );
  setHero(0);
  const timer = setInterval(() => {
    if (!document.getElementById("y1img")) {
      return clearInterval(timer);
    }
    setHero((current + 1) % XB11_HERO.length);
  }, 6000);
  xbox2011Wire(key, addr, callback);
  screen.classList.add("open");
}
function xbox2011LiveId(key, addr, callback, mode) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2011Home(key, addr, callback);
  const emailOpts = emails
    .map((email) => `<option${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`)
    .join("");
  sList.innerHTML = xbox2011Shell(
    mode === "in"
      ? `<div class="y1pn"><div class="y1ph">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</div><div class="y1pb">${FL_I18N.L("WEB_AND_USE_YOUR_WINDOWS_LIVE_ID")}
          <label>${FL_I18N.L("WEB_AND_WINDOWS_LIVE_ID")}</label><select id="y1e">${emailOpts}</select>
          <label>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</label><input type="password" id="y1p" autocomplete="off">
          <button class="y1btn" id="y1in">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</button><div class="y1w" id="y1w"></div>
          <div style="margin-top:6px">${FL_I18N.L("WEB_AND_DON_T_HAVE_A_WINDOWS")} <a class="y1ln" id="y1up">${FL_I18N.L("WORK_EVENTS_SIGN_UP")}</a></div></div></div>`
      : `<div class="y1pn"><div class="y1ph">${FL_I18N.L("WEB_AND_JOIN_XBOX_LIVE_FREE")}</div><div class="y1pb">${FL_I18N.L("WEB_AND_CREATE_YOUR_FREE_XBOX_LIVE")}
          <label>${FL_I18N.L("WEB_AND_WINDOWS_LIVE_ID_E_MAIL")}</label><select id="y1e">${emailOpts}</select>
          <label>${FL_I18N.L("WEB_AND_CREATE_A_PASSWORD")}</label><input type="password" id="y1p" autocomplete="off"><div class="y1hint">6-character minimum; case sensitive</div>
          <label>${FL_I18N.L("WEB_AND_RETYPE_PASSWORD")}</label><input type="password" id="y1c" autocomplete="off">
          <button class="y1btn" id="y1go">${FL_I18N.L("MONEY_AND_NEXT")}</button><div class="y1w" id="y1w"></div>
          <div style="margin-top:6px">${FL_I18N.L("WEB_AND_ALREADY_HAVE_A_WINDOWS_LIVE")} <a class="y1ln" id="y1bk">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</a></div></div></div>`,
  );
  sList.scrollTop = 0;
  xbox2011Wire(key, addr, callback);
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("y1w");
  if (!emails.length) {
    msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL");
  }
  if (mode === "in") {
    pwAutofill(byId("y1p"), [byId("y1p")], 16);
    byId("y1up").onclick = () => {
      play("choice");
      xbox2011LiveId(key, addr, callback, "up");
    };
    byId("y1in").onclick = () => {
      play("choice");
      msgBox.textContent = "";
      const email = byId("y1e").value;
      const pw = byId("y1p").value;
      const found = Object.keys(state.social).find(
        (other) =>
          socBase(other) === "xboxlive" &&
          !state.social[other].stranger &&
          state.social[other].email === email,
      );
      if (found && pwOf(found) === pw) {
        if (state.social[found].banned) {
          msgBox.textContent = L("WEB_AND_THIS_XBOX_LIVE_ACCOUNT_HAS");
        } else {
          openSocialAccount(found);
        }
      } else {
        msgBox.textContent = L("WEB_AND_THE_WINDOWS_LIVE_ID_OR");
      }
    };
    return screen.classList.add("open");
  }
  pwAutofill(byId("y1p"), [byId("y1p"), byId("y1c")], 16);
  byId("y1bk").onclick = () => {
    play("choice");
    xbox2011LiveId(key, addr, callback, "in");
  };
  byId("y1go").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const email = byId("y1e").value;
    const pw = byId("y1p").value;
    if (email) {
      if (pw.length < 6 || /\s/.test(pw)) {
        msgBox.textContent = L("WEB_AND_TYPE_A_PASSWORD_THAT_IS");
      } else if (pw === byId("y1c").value) {
        xbox2011Gamertag(key, email, pw, addr, callback);
      } else {
        msgBox.textContent = L("WEB_AND_THESE_PASSWORDS_DON_T_MATCH_2");
      }
    } else {
      msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL");
    }
  };
  screen.classList.add("open");
}
function xbox2011Gamertag(key, addr, pw, mode, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2011LiveId(key, mode, callback, "up");
  const nameText = (cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || FL_I18N.L("WEB_AND_PLAYER"))
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 15);
  sList.innerHTML = xbox2011Shell(
    `<div class="y1pn"><div class="y1ph">${FL_I18N.L("WEB_AND_CHOOSE_YOUR_GAMERTAG")}</div><div class="y1pb">${FL_I18N.L("WEB_AND_YOUR_GAMERTAG_IS_YOUR_IDENTITY")}
        <label>${FL_I18N.L("WEB_AND_GAMERTAG")}</label><input id="y1g" maxlength="15" autocomplete="off" spellcheck="false" value="${escAttr(nameText)}">
        <div class="y1hint">${FL_I18N.L("WEB_AND_UP_TO_15_CHARACTERS_LETTERS")}</div>
        <button class="y1btn y1gry" id="y1ck">${FL_I18N.L("WEB_AND_CHECK_AVAILABILITY_2")}</button> <button class="y1btn" id="y1ok">${FL_I18N.L("WEB_AND_I_ACCEPT")}</button>
        <div class="y1hint" style="margin-top:8px">${FL_I18N.L("WEB_AND_BY_CLICKING_I_ACCEPT_YOU")}</div><div class="y1w" id="y1w"></div></div></div>`,
  );
  sList.scrollTop = 0;
  xbox2011Wire(key, mode, callback);
  const byId = (id) => document.getElementById(id);
  const box = byId("y1w");
  const check = () => {
    const gamertag = String(byId("y1g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const handle = gamertag.toLowerCase();
    if (!gamertag) {
      return L("WEB_AND_PLEASE_ENTER_A_GAMERTAG");
    }
    if (!/^[A-Za-z][A-Za-z0-9 ]{0,14}$/.test(gamertag)) {
      return L("WEB_AND_GAMERTAGS_CAN_USE_ONLY_LETTERS");
    }
    if (isBadName(gamertag)) {
      return L("WEB_AND_THAT_GAMERTAG_ISN_T_ALLOWED");
    }
    const owner = npcOwner("xboxlive", handle.replace(/ /g, ""));
    if (
      (owner && !owner.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "xboxlive" && String(state.social[other].handle || "").toLowerCase() === handle,
      )
    ) {
      return L("WEB_AND_SORRY_IS_NOT_AVAILABLE", { ESC_ATTR: escAttr(gamertag) });
    } else {
      return "";
    }
  };
  byId("y1ck").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = err ? "#d23" : "#77bb44";
    box.innerHTML = err || L("WEB_AND_IS_AVAILABLE", { ESC_ATTR: escAttr(byId("y1g").value.trim()) });
  };
  byId("y1ok").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = "#d23";
    box.innerHTML = err;
    if (err) {
      return;
    }
    const handle = String(byId("y1g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    socialSignup(key, addr, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    if (callback) {
      callback();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 4. XBOX 2009 SIGN-UP PAGES
// =================================================================================================
const XB09_CSS =
  "<style>\n    .xb09{background:linear-gradient(#d6d6d6,#e4e4e4 300px,#dcdcdc);color:#333;font:12px 'Segoe UI',Tahoma,Arial,sans-serif;min-height:100%;padding-bottom:14px}\n    .xb09 *{font-family:'Segoe UI',Tahoma,Arial,sans-serif}\n    .xb09 .x9tp{background:linear-gradient(#7a7a7a,#5c5c5c);box-shadow:0 2px 3px rgba(0,0,0,.25);height:24px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border-radius:0 0 12px 12px;margin:0 4px}\n    .xb09 .x9tp span{color:#ddd;font-size:10px;display:flex;align-items:center;gap:6px}\n    .xb09 .x9tp i{display:inline-block;width:11px;height:12px;background:url(social/xbox/2009-globe.png) no-repeat}\n    .xb09 .x9tp em{font-style:normal;color:#9c3}\n    .xb09 .x9tp a{color:#9c3;font-size:10px;cursor:pointer;margin-left:8px}\n    .xb09 .x9br{display:flex;align-items:center;justify-content:space-between;padding:10px 10px 6px;gap:8px}\n    .xb09 .x9br img.x9lg{width:96px;height:auto}\n    .xb09 .x9gc{display:flex;align-items:center;gap:6px;cursor:pointer}\n    .xb09 .x9gc b{color:#5a9d0a;font-size:11px;line-height:1.2;text-align:right}\n    .xb09 .x9gc i{display:block;width:34px;height:34px;background:url(social/xbox/2009-signout.png) 0 0 no-repeat;border:1px solid #fff}\n    .xb09 .x9sr{display:flex;align-items:center;margin:0 10px 8px;height:22px;background:#fff;border:1px solid #bbb}\n    .xb09 .x9sr input{flex:1;height:20px;border:0;font-size:11px;padding:0 6px;color:#333;background:#fff;min-width:0}\n    .xb09 .x9sr span{width:21px;height:16px;background:url(social/xbox/2009-sbtn.png) no-repeat;margin-right:2px}\n    .xb09 .x9sr span+span{background-image:url(social/xbox/2009-mybtn.png)}\n    .xb09 .x9nv{background:linear-gradient(#cfcfcf,#bdbdbd);display:flex;flex-wrap:wrap;justify-content:space-around;padding:4px 2px;box-shadow:0 3px 4px rgba(0,0,0,.12)}\n    .xb09 .x9nv a{color:#333;font-weight:700;font-size:11px;padding:2px 4px;cursor:pointer}\n    .xb09 .x9bd{background:#f4f4f4;margin:12px 8px 0;border-radius:6px;padding:8px;box-shadow:0 1px 3px rgba(0,0,0,.12)}\n    .xb09 .x9hero{display:block;width:100%;height:auto;border-radius:4px 4px 0 0}\n    .xb09 .x9sub{display:flex}\n    .xb09 .x9sub img{width:50%;height:auto;display:block}\n    .xb09 .x9sub img:last-child{border-radius:0 0 4px 0}.xb09 .x9sub img:first-child{border-radius:0 0 0 4px}\n    .xb09 .x9mo{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}\n    .xb09 .x9mc{background:#fff;border:1px solid #ddd;border-radius:5px;padding:3px;box-shadow:0 1px 2px rgba(0,0,0,.08)}\n    .xb09 .x9mc img{display:block;width:100%;height:auto}\n    .xb09 .x9cs{display:block;width:120px;margin:10px auto 0}\n    .xb09 .x9fl{text-align:center;margin:14px 6px 6px;font-size:11px;line-height:1.7}\n    .xb09 .x9fl a{color:#5a9d0a;cursor:pointer}\n    .xb09 .x9fl img{vertical-align:middle}\n    .xb09 .x9lg2{display:flex;align-items:center;gap:10px;justify-content:center;border-top:1px solid #bbb;margin:6px 12px 0;padding-top:8px}\n    .xb09 .x9lg2 b{color:#888;font:italic 700 15px Arial,sans-serif}\n    .xb09 .x9lg2 div{font-size:10px;color:#666;line-height:1.6}\n    .xb09 .x9pn{background:#fff;border:1px solid #c6c6c6;border-radius:6px;margin:12px 8px 0;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.12)}\n    .xb09 .x9ph{background:linear-gradient(#7dbf2a,#5a9d0a);color:#fff;font-weight:700;font-size:14px;padding:8px 12px}\n    .xb09 .x9ph.x9wl{background:linear-gradient(#3e7cc5,#1f5aa6)}\n    .xb09 .x9pb{padding:10px 12px 14px}\n    .xb09 .x9pb label{display:block;font-weight:700;font-size:12px;margin:10px 0 3px;color:#333}\n    .xb09 .x9pb input,.xb09 .x9pb select{width:100%;height:24px;border:1px solid #abadb3;font-size:12px;padding:0 4px;box-sizing:border-box;color:#000;background:#fff}\n    .xb09 .x9hint{color:#777;font-size:11px;margin-top:3px}\n    .xb09 .x9btn{margin-top:12px;font-size:12px;padding:4px 14px;background:linear-gradient(#fdfdfd,#e2e2e2);border:1px solid #8e8f8f;border-radius:3px;color:#000;cursor:pointer}\n    .xb09 .x9btn.x9go{background:linear-gradient(#8fcc3a,#5a9d0a);border-color:#4a8a06;color:#fff;font-weight:700}\n    .xb09 .x9w{color:#c00;font-size:11px;min-height:15px;margin-top:6px}\n    .xb09 .x9ln{color:#1f5aa6;text-decoration:underline;cursor:pointer}\n  </style>";
function xbox2009Shell(body) {
  return `${XB09_CSS}<div class="xb09"><div class="x9tp"><span>${FL_I18N.L("MY_JOB_UNITED_STATES")} <i></i><em>${FL_I18N.L("WEB_AND_INTERNATIONAL")}</em></span><span><a>${FL_I18N.L("WEB_AND_MARKETPLACE")}</a><a>${FL_I18N.L("WEB_AND_FORUMS")}</a><a id="x9si">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</a></span></div>
      <div class="x9br"><img class="x9lg" src="social/xbox/2009-logo.png" alt="Xbox.com"><div class="x9gc" id="x9jn"><b>${FL_I18N.L("WEB_AND_JOIN_XBOX_LIVE_FREE_2")}</b><i></i></div></div>
      <div class="x9sr"><input placeholder="Search Xbox.com"><span></span><span></span></div>
      <div class="x9nv"><a>${FL_I18N.L("WEB_AND_XBOX_360")}</a><a>${FL_I18N.L("WEB_AND_GAMES")}</a><a>${FL_I18N.L("WEB_AND_ACCESSORIES")}</a><a>${FL_I18N.L("WEB_AND_XBOX_LIVE_2")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_SUPPORT")}</a><a>${FL_I18N.L("WEB_AND_COMMUNITY")}</a></div>
      ${body}
      <div class="x9fl"><a>${FL_I18N.L("WEB_AND_MICROSOFT_GAME_STUDIOS")}</a> | <a>${FL_I18N.L("AVATAR_AND_JOBS")}</a> | <a>${FL_I18N.L("WEB_AND_FORUMS")}</a> | <a>${FL_I18N.L("WEB_AND_SITEMAP")}</a> | <a>Español</a> | <a>${FL_I18N.L("EMAIL_POOL_NEWSLETTER")}</a> | <a>${FL_I18N.L("WEB_AND_MOBILE")}</a> | <a>${FL_I18N.L("SOCIAL_ACCOUNTS_FEEDBACK")}</a> | <a>${FL_I18N.L("WEB_AND_ADVERTISE")}</a> | <img src="social/xbox/2009-rss.jpg" alt="RSS"></div>
      <div class="x9lg2"><b>${FL_I18N.L("WEB_AND_MICROSOFT")}</b><div>&copy;${FL_I18N.L("WEB_AND_2009_MICROSOFT_CORPORATION_ALL_RIGHTS")}<br>${FL_I18N.L("WEB_AND_PRIVACY_STATEMENT_XBOX_COM_TERMS")}</div></div></div>`;
}
function xbox2009Wire(key, addr, callback) {
  const byId = (id) => document.getElementById(id);
  byId("x9si").onclick = () => {
    play("choice");
    xbox2009LiveId(key, addr, callback, "in");
  };
  byId("x9jn").onclick = () => {
    play("choice");
    xbox2009LiveId(key, addr, callback, "up");
  };
}
function xbox2009Home(key, addr, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = xbox2009Shell(
    '<div class="x9bd"><img class="x9hero" src="social/xbox/2009-hero1.jpg" alt="Project Natal"><div class="x9sub"><img src="social/xbox/2009-hero2.jpg" alt="Halo 3 ODST"><img src="social/xbox/2009-hero3.jpg" alt="Forza 3"></div>\n      <div class="x9mo"><div class="x9mc"><img src="social/xbox/2009-m1.png" alt="More Games"></div><div class="x9mc"><img src="social/xbox/2009-m2.png" alt="More Entertainment"></div><div class="x9mc"><img src="social/xbox/2009-m3.png" alt="More Social"></div></div>\n      <img class="x9cs" src="social/xbox/2009-console.png" alt="Xbox 360 Consoles"></div>',
  );
  sList.scrollTop = 0;
  xbox2009Wire(key, addr, callback);
  screen.classList.add("open");
}
function xbox2009LiveId(key, addr, callback, mode) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2009Home(key, addr, callback);
  const emailOpts = emails
    .map((email) => `<option${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`)
    .join("");
  sList.innerHTML = xbox2009Shell(
    mode === "in"
      ? `<div class="x9pn"><div class="x9ph x9wl">${FL_I18N.L("WEB_AND_SIGN_IN_WITH_YOUR_WINDOWS")}</div><div class="x9pb">
          <label>${FL_I18N.L("WEB_AND_WINDOWS_LIVE_ID")}</label><select id="x9e">${emailOpts}</select>
          <label>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</label><input type="password" id="x9p" autocomplete="off">
          <button class="x9btn" id="x9in">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</button><div class="x9w" id="x9w"></div>
          <div style="margin-top:6px">${FL_I18N.L("WEB_AND_DON_T_HAVE_A_WINDOWS")} <a class="x9ln" id="x9up">${FL_I18N.L("WORK_EVENTS_SIGN_UP")}</a></div></div></div>`
      : `<div class="x9pn"><div class="x9ph x9wl">${FL_I18N.L("WEB_AND_JOIN_XBOX_LIVE_FREE_2")}</div><div class="x9pb">
          ${FL_I18N.L("WEB_AND_SIGN_UP_FOR_A_FREE")}
          <label>${FL_I18N.L("WEB_AND_WINDOWS_LIVE_ID_E_MAIL")}</label><select id="x9e">${emailOpts}</select>
          <label>${FL_I18N.L("WEB_AND_CREATE_A_PASSWORD")}</label><input type="password" id="x9p" autocomplete="off"><div class="x9hint">Six-character minimum; case sensitive</div>
          <label>${FL_I18N.L("WEB_AND_RETYPE_PASSWORD")}</label><input type="password" id="x9c" autocomplete="off">
          <button class="x9btn x9go" id="x9go">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button><div class="x9w" id="x9w"></div>
          <div style="margin-top:6px">${FL_I18N.L("WEB_AND_ALREADY_HAVE_A_WINDOWS_LIVE")} <a class="x9ln" id="x9bk">${FL_I18N.L("WEB_AND_SIGN_IN_3")}</a></div></div></div>`,
  );
  sList.scrollTop = 0;
  xbox2009Wire(key, addr, callback);
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("x9w");
  if (!emails.length) {
    msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL");
  }
  if (mode === "in") {
    pwAutofill(byId("x9p"), [byId("x9p")], 16);
    byId("x9up").onclick = () => {
      play("choice");
      xbox2009LiveId(key, addr, callback, "up");
    };
    byId("x9in").onclick = () => {
      play("choice");
      msgBox.textContent = "";
      const email = byId("x9e").value;
      const pw = byId("x9p").value;
      const found = Object.keys(state.social).find(
        (other) =>
          socBase(other) === "xboxlive" &&
          !state.social[other].stranger &&
          state.social[other].email === email,
      );
      if (found && pwOf(found) === pw) {
        if (state.social[found].banned) {
          msgBox.textContent = L("WEB_AND_THIS_XBOX_LIVE_ACCOUNT_HAS");
        } else {
          openSocialAccount(found);
        }
      } else {
        msgBox.textContent = L("WEB_AND_THE_E_MAIL_ADDRESS_OR");
      }
    };
    return screen.classList.add("open");
  }
  pwAutofill(byId("x9p"), [byId("x9p"), byId("x9c")], 16);
  byId("x9bk").onclick = () => {
    play("choice");
    xbox2009LiveId(key, addr, callback, "in");
  };
  byId("x9go").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const email = byId("x9e").value;
    const pw = byId("x9p").value;
    if (email) {
      if (pw.length < 6 || /\s/.test(pw)) {
        msgBox.textContent = L("WEB_AND_TYPE_A_PASSWORD_THAT_IS_2");
      } else if (pw === byId("x9c").value) {
        xbox2009Gamertag(key, email, pw, addr, callback);
      } else {
        msgBox.textContent = L("WEB_AND_THE_PASSWORDS_DON_T_MATCH");
      }
    } else {
      msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL");
    }
  };
  screen.classList.add("open");
}
function xbox2009Gamertag(key, addr, pw, mode, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2009LiveId(key, mode, callback, "up");
  const nameText = (cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || FL_I18N.L("WEB_AND_PLAYER"))
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 15);
  sList.innerHTML = xbox2009Shell(
    `<div class="x9pn"><div class="x9ph">${FL_I18N.L("WEB_AND_CHOOSE_YOUR_GAMERTAG")}</div><div class="x9pb">
        ${FL_I18N.L("WEB_AND_YOUR_GAMERTAG_IS_YOUR_XBOX")}
        <label>${FL_I18N.L("WEB_AND_GAMERTAG")}</label><input id="x9g" maxlength="15" autocomplete="off" spellcheck="false" value="${escAttr(nameText)}">
        <div class="x9hint">${FL_I18N.L("WEB_AND_UP_TO_15_CHARACTERS_LETTERS")}</div>
        <button class="x9btn" id="x9ck">${FL_I18N.L("WEB_AND_CHECK_AVAILABILITY_2")}</button> <button class="x9btn x9go" id="x9ok">${FL_I18N.L("WEB_AND_I_ACCEPT")}</button>
        <div class="x9hint" style="margin-top:8px">${FL_I18N.L("WEB_AND_BY_CLICKING_I_ACCEPT_YOU_2")}</div><div class="x9w" id="x9w"></div></div></div>`,
  );
  sList.scrollTop = 0;
  xbox2009Wire(key, mode, callback);
  const byId = (id) => document.getElementById(id);
  const box = byId("x9w");
  const check = () => {
    const gamertag = String(byId("x9g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const handle = gamertag.toLowerCase();
    if (!gamertag) {
      return L("WEB_AND_PLEASE_ENTER_A_GAMERTAG");
    }
    if (!/^[A-Za-z][A-Za-z0-9 ]{0,14}$/.test(gamertag)) {
      return L("WEB_AND_GAMERTAGS_CAN_USE_ONLY_LETTERS");
    }
    if (isBadName(gamertag)) {
      return L("WEB_AND_THAT_GAMERTAG_ISN_T_ALLOWED");
    }
    const owner = npcOwner("xboxlive", handle.replace(/ /g, ""));
    if (
      (owner && !owner.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "xboxlive" && String(state.social[other].handle || "").toLowerCase() === handle,
      )
    ) {
      return L("WEB_AND_SORRY_IS_NOT_AVAILABLE", { ESC_ATTR: escAttr(gamertag) });
    } else {
      return "";
    }
  };
  byId("x9ck").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = err ? "#c00" : "#5a9d0a";
    box.innerHTML = err || L("WEB_AND_IS_AVAILABLE", { ESC_ATTR: escAttr(byId("x9g").value.trim()) });
  };
  byId("x9ok").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = "#c00";
    box.innerHTML = err;
    if (err) {
      return;
    }
    const handle = String(byId("x9g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    socialSignup(key, addr, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    if (callback) {
      callback();
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 5. XBOX 2003 PASSPORT SIGN-UP PAGES
// =================================================================================================
const XB03_CSS =
  '<style>\n    .xb03{background:#fff;color:#000;font:11px Verdana,Arial,Helvetica,sans-serif;min-height:100%;padding-bottom:12px}\n    .xb03 *{font-family:Verdana,Arial,Helvetica,sans-serif}\n    .xb03 .x3tp{display:flex;align-items:center;justify-content:flex-end;gap:5px;padding:6px 6px 4px;flex-wrap:wrap}\n    .xb03 .x3tp input{width:92px;height:17px;border:1px solid #7f9db9;font-size:11px;padding:0 3px;box-sizing:border-box;color:#000;background:#fff}\n    .xb03 .x3tp span{font-size:11px;color:#000;display:flex;align-items:center;gap:3px}\n    .xb03 .x3tp img{display:block}\n    .xb03 .x3tp .x3si{cursor:pointer}\n    .xb03 .x3hd{position:relative;width:100%;aspect-ratio:770/160;background:url(social/xbox/2003-header.png) center/100% 100% no-repeat}\n    .xb03 .x3dt{position:absolute;left:9%;top:47%;font-size:9px;color:#000}\n    .xb03 .x3nv{display:flex;flex-wrap:wrap;justify-content:center;background:#040404;border-radius:0 0 10px 10px;margin:-2px 6px 0;padding:3px 4px}\n    .xb03 .x3nv a{color:#fff;font-size:10px;padding:4px 6px;border-left:1px solid #555;cursor:pointer}\n    .xb03 .x3nv a:first-child{border-left:0;background:#99bb78;color:#000}\n    .xb03 .x3gl{background:#c0d5aa;margin:8px 6px 0;padding:6px}\n    .xb03 .x3g{display:flex;gap:6px;align-items:center;margin:4px 0 8px}\n    .xb03 .x3g img{width:70px;height:70px;flex:none}\n    .xb03 .x3g b{color:#4b8b17;font-style:italic}\n    .xb03 .x3rc{margin:8px 6px 0;text-align:center}\n    .xb03 .x3rc img{display:block;margin:0 auto 6px;max-width:100%}\n    .xb03 .x3lv{list-style:none;padding:0;margin:6px 0 10px;text-align:left;display:inline-block}\n    .xb03 .x3lv li{color:#3d7d14;font-style:italic;margin:5px 0;padding-left:12px;position:relative}\n    .xb03 .x3lv li::before{content:"";position:absolute;left:0;top:4px;width:5px;height:5px;background:#6aa632}\n    .xb03 .x3cap{color:#3d7d14;font-style:italic;font-size:11px}\n    .xb03 .x3ft{display:block;width:100%;height:auto;margin-top:12px}\n    .xb03 .x3fl{text-align:center;color:#555;margin:8px 4px 6px}\n    .xb03 .x3fl a{color:#555;text-decoration:none;cursor:pointer}\n    .xb03 .x3cp{text-align:center;color:#555;font-size:9px;line-height:1.5;margin:0 8px}\n    .xb03 .x3cp b{font-weight:700}\n    .xb03 .x3pp{border:1px solid #4b6fae;margin:10px 8px 0;background:#fff}\n    .xb03 .x3pph{background:#1d4fa0;color:#fff;font-weight:700;font-size:12px;padding:6px 8px}\n    .xb03 .x3ppb{padding:10px 10px 12px}\n    .xb03 .x3ppb label{display:block;font-weight:700;margin:8px 0 3px}\n    .xb03 .x3ppb input,.xb03 .x3ppb select{width:100%;height:20px;border:1px solid #7f9db9;font-size:11px;padding:0 3px;box-sizing:border-box;color:#000;background:#fff}\n    .xb03 .x3ppb .x3hint{color:#555;font-size:10px;margin-top:3px}\n    .xb03 .x3btn{margin-top:12px;font-size:11px;padding:3px 12px;background:#ece9d8;border:1px solid #707070;border-radius:3px;color:#000;cursor:pointer}\n    .xb03 .x3w{color:#c00;font-size:11px;min-height:14px;margin-top:6px}\n    .xb03 .x3ln{color:#00c;text-decoration:underline;cursor:pointer}\n    .xb03 .x3gt{border:1px solid #6aa632;margin:10px 8px 0;background:#f2f7ec}\n    .xb03 .x3gth{background:#040404;color:#9fd36d;font-weight:700;font-size:12px;padding:6px 8px}\n  </style>';
function xbox2003Shell(body) {
  const year = socYear();
  return `${XB03_CSS}<div class="xb03"><div class="x3tp"><input placeholder="Search"><span><img src="social/xbox/2003-country.png" alt="">${FL_I18N.L("WEB_AND_INTERNATIONAL")}</span><span><img src="social/xbox/2003-account.png" alt="">${FL_I18N.L("WEB_AND_MY_ACCOUNT")}</span><img class="x3si" id="x3si" src="social/xbox/2003-signin.png" alt="Sign in with your .NET Passport" title="Sign in with your .NET Passport"></div>
      <div class="x3hd"><div class="x3dt">${FL_I18N.L("WEB_AND_UNITED_STATES", { VALUE: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][(year * 7) % 12], PAD_START: String(((year * 13) % 28) + 1).padStart(2, "0") })}</div></div>
      <div class="x3nv"><a>${FL_I18N.L("SPEND_EVENTS_HOME")}</a><a>${FL_I18N.L("WEB_AND_PRODUCT_CATALOG")}</a><a>${FL_I18N.L("WEB_AND_GAMES")}</a><a>${FL_I18N.L("MONEY_AND_XBOX_LIVE")}</a><a>${FL_I18N.L("WEB_AND_NEWS_AND_EVENTS")}</a><a>${FL_I18N.L("WEB_AND_COMMUNITY")}</a><a>${FL_I18N.L("WEB_AND_DISCOVER_XBOX")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_SUPPORT")}</a></div>
      ${body}
      <img class="x3ft" src="social/xbox/2003-footer.jpg" alt="">
      <div class="x3fl"><a>${FL_I18N.L("WEB_AND_MICROSOFT_GAME_STUDIOS")}</a> | <a>${FL_I18N.L("WEB_AND_XBOX_JOBS")}</a> | <a>${FL_I18N.L("WEB_AND_XBOX_GEAR_STORE")}</a> | <a>${FL_I18N.L("WEB_AND_XBOX_FORUMS")}</a></div>
      <div class="x3cp">&copy;${FL_I18N.L("WEB_AND_MICROSOFT_CORPORATION_ALL_RIGHTS_RESERVED", { MIN: Math.min(year, 2003) })} <b>${FL_I18N.L("WEB_AND_TRUSTE_APPROVED_PRIVACY_STATEMENT")}</b> | <b>${FL_I18N.L("WEB_AND_TERMS_OF_USE")}</b> | <b>${FL_I18N.L("WEB_AND_CODE_OF_CONDUCT")}</b></div></div>`;
}
function xbox2003Home(key, addr, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = xbox2003Shell(
    `<div class="x3gl">${[
      ["g1", L("WEB_AND_COUNTER_STRIKETM_FOR_THE_XBOX"), L("WEB_AND_THE_POPULAR_FPS_GOES_ONLINE")],
      ["g2", L("WEB_AND_NINJA_GAIDEN"), L("WEB_AND_USE_YOUR_WITS_YOUR_DEADLY")],
      ["g3", L("WEB_AND_CRIMSON_SKIESTM_HIGH_ROAD_TO"), L("WEB_AND_PILOT_WARPLANES_AND_RESCUE_DAMES")],
      ["g4", L("WEB_AND_NEED_FOR_SPEEDTM_UNDERGROUND"), L("WEB_AND_TRICK_OUT_YOUR_CAR_AND")],
      ["g5", L("WEB_AND_TOP_SPINTM"), `${FL_I18N.L("WEB_AND_TAKE_YOUR_GAME_FROM_THE")} <i>${FL_I18N.L("MONEY_AND_LIVE")}</i>.`],
    ]
      .map(
        ([hero, index, caption]) =>
          `<div class="x3g"><img src="social/xbox/2003-${hero}.jpg" alt=""><div><b>${index}</b> ${caption}</div></div>`,
      )
      .join(
        "",
      )}</div>
      <div class="x3rc"><img src="social/xbox/2003-plat.jpg" alt="Platinum Hits"><img src="social/xbox/2003-hdrlive.png" alt="Xbox Live"><img src="social/xbox/2003-live70.jpg" alt="More than 70 Xbox Live games">
        <ul class="x3lv"><li>${FL_I18N.L("WEB_AND_MAGIC_THE_GATHERING")}</li><li>${FL_I18N.L("WEB_AND_CONTENT_DOWNLOAD_GRIT")}</li><li>${FL_I18N.L("WEB_AND_PLAY_THE_BAND_O_A")}</li></ul>
        <img src="social/xbox/2003-hdrwm.png" alt="Windows Media"><img src="social/xbox/2003-r6.jpg" alt=""><div class="x3cap">${FL_I18N.L("WEB_AND_TOM_CLANCY_S_RAINBOW_SIX")}<br>${FL_I18N.L("WEB_AND_CELEBRITY_EVENT")}</div></div>`,
  );
  sList.scrollTop = 0;
  document.getElementById("x3si").onclick = () => {
    play("choice");
    xbox2003Passport(key, addr, callback);
  };
  screen.classList.add("open");
}
function xbox2003Passport(key, addr, callback, mode = "in") {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2003Home(key, addr, callback);
  const emailOpts = emails
    .map((email) => `<option${email.addr === addr ? " selected" : ""}>${escAttr(email.addr)}</option>`)
    .join("");
  sList.innerHTML = xbox2003Shell(
    mode === "in"
      ? `<div class="x3pp"><div class="x3pph">${FL_I18N.L("WEB_AND_NET_PASSPORT_SIGN_IN")}</div><div class="x3ppb">
          <label>${FL_I18N.L("WEB_AND_E_MAIL_ADDRESS")}</label><select id="x3e">${emailOpts}</select>
          <label>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</label><input type="password" id="x3p" autocomplete="off">
          <button class="x3btn" id="x3in">${FL_I18N.L("WEB_AND_SIGN_IN")}</button><div class="x3w" id="x3w"></div>
          <div style="margin-top:8px">${FL_I18N.L("WEB_AND_DON_T_HAVE_A_NET")} <a class="x3ln" id="x3up">${FL_I18N.L("WEB_AND_SIGN_UP")}</a></div></div></div>`
      : `<div class="x3pp"><div class="x3pph">${FL_I18N.L("WEB_AND_GET_A_NET_PASSPORT")}</div><div class="x3ppb">
          <label>${FL_I18N.L("WEB_AND_E_MAIL_ADDRESS")}</label><select id="x3e">${emailOpts}</select><div class="x3hint">${FL_I18N.L("WEB_AND_THIS_WILL_BE_YOUR_NET")}</div>
          <label>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</label><input type="password" id="x3p" autocomplete="off"><div class="x3hint">Six-character minimum; no spaces.</div>
          <label>${FL_I18N.L("WEB_AND_RETYPE_PASSWORD")}</label><input type="password" id="x3c" autocomplete="off">
          <button class="x3btn" id="x3go">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button><div class="x3w" id="x3w"></div>
          <div style="margin-top:8px">${FL_I18N.L("WEB_AND_ALREADY_HAVE_A_NET_PASSPORT")} <a class="x3ln" id="x3bk">${FL_I18N.L("WEB_AND_SIGN_IN")}</a></div></div></div>`,
  );
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("x3w");
  byId("x3si").onclick = () => {
    play("choice");
    xbox2003Passport(key, addr, callback, "in");
  };
  if (!emails.length) {
    msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL_2");
  }
  if (mode === "in") {
    pwAutofill(byId("x3p"), [byId("x3p")], 16);
    byId("x3up").onclick = () => {
      play("choice");
      xbox2003Passport(key, addr, callback, "up");
    };
    byId("x3in").onclick = () => {
      play("choice");
      msgBox.textContent = "";
      const email = byId("x3e").value;
      const pw = byId("x3p").value;
      const found = Object.keys(state.social).find(
        (other) =>
          socBase(other) === "xboxlive" &&
          !state.social[other].stranger &&
          state.social[other].email === email,
      );
      if (found && pwOf(found) === pw) {
        if (state.social[found].banned) {
          msgBox.textContent = L("WEB_AND_THIS_XBOX_LIVE_ACCOUNT_HAS_2");
        } else {
          openSocialAccount(found);
        }
      } else {
        msgBox.textContent = L("WEB_AND_THE_E_MAIL_ADDRESS_OR_2");
      }
    };
  } else {
    pwAutofill(byId("x3p"), [byId("x3p"), byId("x3c")], 16);
    byId("x3bk").onclick = () => {
      play("choice");
      xbox2003Passport(key, addr, callback, "in");
    };
    byId("x3go").onclick = () => {
      play("choice");
      msgBox.textContent = "";
      const email = byId("x3e").value;
      const pw = byId("x3p").value;
      if (email) {
        if (pw.length < 6 || /\s/.test(pw)) {
          msgBox.textContent = L("WEB_AND_YOUR_PASSWORD_MUST_BE_AT_2");
        } else if (pw === byId("x3c").value) {
          xbox2003Gamertag(key, email, pw, addr, callback);
        } else {
          msgBox.textContent = L("WEB_AND_THE_PASSWORDS_YOU_TYPED_DO");
        }
      } else {
        msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL_2");
      }
    };
  }
  screen.classList.add("open");
}
function xbox2003Gamertag(key, addr, pw, mode, callback) {
  sTitle.textContent = L("WEB_AND_XBOX_LIVE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => xbox2003Passport(key, mode, callback, "up");
  const nameText = (cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || FL_I18N.L("WEB_AND_PLAYER"))
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 15);
  sList.innerHTML = xbox2003Shell(
    `<div class="x3gt"><div class="x3gth">${FL_I18N.L("WEB_AND_CHOOSE_YOUR_GAMERTAG_2")}</div><div class="x3ppb">
        ${FL_I18N.L("WEB_AND_YOUR_GAMERTAG_IS_YOUR_NAME")} <i>${FL_I18N.L("MONEY_AND_LIVE")}</i>${FL_I18N.L("WEB_AND_EVERYONE_YOU_PLAY_WITH_WILL")}
        <label>${FL_I18N.L("WEB_AND_GAMERTAG")}</label><input id="x3g" maxlength="15" autocomplete="off" spellcheck="false" value="${escAttr(nameText)}">
        <div class="x3hint">${FL_I18N.L("WEB_AND_UP_TO_15_CHARACTERS_USE")}</div>
        <button class="x3btn" id="x3ck">${FL_I18N.L("WEB_AND_CHECK_AVAILABILITY")}</button> <button class="x3btn" id="x3ok">${FL_I18N.L("WEB_AND_CREATE_GAMERTAG")}</button><div class="x3w" id="x3w"></div></div></div>`,
  );
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const box = byId("x3w");
  byId("x3si").onclick = () => {
    play("choice");
    xbox2003Passport(key, mode, callback, "in");
  };
  const check = () => {
    const gamertag = String(byId("x3g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    const handle = gamertag.toLowerCase();
    if (!gamertag) {
      return L("WEB_AND_PLEASE_ENTER_A_GAMERTAG");
    }
    if (!/^[A-Za-z][A-Za-z0-9 ]{0,14}$/.test(gamertag)) {
      return L("WEB_AND_GAMERTAGS_CAN_USE_ONLY_LETTERS");
    }
    if (isBadName(gamertag)) {
      return L("WEB_AND_THAT_GAMERTAG_IS_NOT_ALLOWED");
    }
    const owner = npcOwner("xboxlive", handle.replace(/ /g, ""));
    if (
      (owner && !owner.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "xboxlive" && String(state.social[other].handle || "").toLowerCase() === handle,
      )
    ) {
      return L("WEB_AND_SORRY_IS_ALREADY_TAKEN", { ESC_ATTR: escAttr(gamertag) });
    } else {
      return "";
    }
  };
  byId("x3ck").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = err ? "#c00" : "#3d7d14";
    box.innerHTML = err || L("WEB_AND_IS_AVAILABLE", { ESC_ATTR: escAttr(byId("x3g").value.trim()) });
  };
  byId("x3ok").onclick = () => {
    play("choice");
    const err = check();
    box.style.color = "#c00";
    box.innerHTML = err;
    if (err) {
      return;
    }
    const handle = String(byId("x3g").value || "")
      .trim()
      .replace(/\s+/g, " ");
    socialSignup(key, addr, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    if (callback) {
      callback();
      return openSocialAccount(key);
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 6. ROBLOX HELPERS AND THE 2020 SIGN-UP PAGE
// =================================================================================================
// New social-account key for a Roblox sign-up ("roblox~N", counted up each time).
const rbxNewKey = () => {
  if (!state.social.roblox) {
    return "roblox";
  }
  let counter = 2;
  while (state.social[`roblox~${counter}`]) {
    counter++;
  }
  return `roblox~${counter}`;
};
const rbxUI = () => socYear() < 2010;
// Picks which Roblox page to show for the current in-game year.
function rbxEraPage(key) {
  const year = socYear();
  if (year < 2007) {
    rbxHome2006(key);
    return true;
  } else if (year === 2013) {
    rbxLogin2013(key);
    return true;
  } else if (year === 2014 || year === 2015) {
    rbxSignup2014(key);
    return true;
  } else if (year === 2016 || year === 2017) {
    rbxLogin2017(key);
    return true;
  } else if (year === 2018) {
    rbxSignup2018(key);
    return true;
  } else {
    return (year === 2019 || year === 2020) && (rbxSignup2020(key), true);
  }
}
const RBX20_CSS =
  "<style>\n    .rb20{background:#232527 url(social/roblox/2020-bg.jpg) center top/cover no-repeat;color:#fff;font-family:'Gotham SSm','Gotham','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;min-height:100%;position:relative}\n    .rb20 .q20top{display:flex;justify-content:flex-end;padding:12px 12px 0}\n    .rb20 .q20lgb{background:#fff;color:#393b3d;border:1px solid #fff;border-radius:6px;font:500 15px 'Gotham SSm','Helvetica Neue',Arial,sans-serif;padding:7px 22px;cursor:pointer}\n    .rb20 .q20logo{display:block;width:200px;height:40px;margin:18px auto 16px;background:url(social/roblox/2020-logo.svg) center/contain no-repeat}\n    .rb20 .q20pn{background:hsla(0,0%,100%,.8);box-shadow:0 1px 4px 0 #191919;margin:0 14px;padding:20px 16px 16px;color:#191919;max-width:400px;box-sizing:border-box}\n    .rb20 .q20pn h3{text-align:center;margin:0 0 16px;color:#191919;font-size:16px;font-weight:700;text-transform:uppercase;line-height:1.2}\n    .rb20 .q20pn label.q20l{display:block;color:#3f3f3f;font-size:14px;margin:0 0 4px}\n    .rb20 .q20bd{display:flex;border:1px solid #707070;border-radius:8px;overflow:hidden;background:transparent}\n    .rb20 .q20bd select{border:0;border-radius:0;height:40px;font:16px 'Gotham SSm','Helvetica Neue',Arial,sans-serif;color:#393b3d;background:transparent;padding:0 6px;min-width:0}\n    .rb20 .q20bd select+select{border-left:1px solid #707070}\n    .rb20 .q20bd .q20mo{width:40%}.rb20 .q20bd .q20dy{width:30%}.rb20 .q20bd .q20yr{width:30%}\n    .rb20 .q20in{display:block;width:100%;height:40px;border:1px solid #707070;border-radius:8px;background:transparent;font:16px 'Gotham SSm','Helvetica Neue',Arial,sans-serif;color:#191919;padding:0 12px;box-sizing:border-box}\n    .rb20 .q20in::placeholder{color:#a3a3a3}\n    .rb20 .q20in.q20bad,.rb20 .q20bd.q20bad,.rb20 .q20gb.q20bad{border-color:#d86868}\n    .rb20 .q20hint{font-size:11px;color:#3f3f3f;margin:3px 0 0}\n    .rb20 .q20v{color:#d86868;font-size:12px;min-height:15px;margin:2px 0 8px}\n    .rb20 .q20gb{display:flex;height:40px;border:1px solid #707070;border-radius:8px;overflow:hidden}\n    .rb20 .q20g{width:50%;display:grid;place-items:center;cursor:pointer}\n    .rb20 .q20g+.q20g{border-left:1px solid #707070}\n    .rb20 .q20g i{display:block;width:36px;height:36px;background-repeat:no-repeat;background-position:0 0;transform:scale(.75)}\n    .rb20 .q20g.q20f i{background-image:url(social/roblox/2020-female.png)}\n    .rb20 .q20g.q20m i{background-image:url(social/roblox/2020-male.png)}\n    .rb20 .q20g.q20sel i{background-position:-36px 0}\n    .rb20 .q20g.q20sel{background:rgba(0,0,0,.06)}\n    .rb20 .q20leg{font-size:12px;color:#3f3f3f;line-height:1.45;margin:10px 0 0;font-weight:300}\n    .rb20 .q20leg a{color:#00a2ff}\n    .rb20 .q20su{display:flex;width:100%;height:44px;align-items:center;justify-content:center;margin-top:12px;background:#00b06f;color:#fff;border:none;border-radius:8px;font:500 16px 'Gotham SSm','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n    .rb20 .q20su:active{background:#3fc679}\n    .rb20 .q20lp{display:none}\n    .rb20 .q20lp.q20open{display:block}\n    .rb20 .q20lp .q20in{margin-bottom:10px}\n    .rb20 .q20lb{display:block;width:100%;height:40px;background:#fff;color:#393b3d;border:1px solid #b8b8b8;border-radius:8px;font:500 16px 'Gotham SSm','Helvetica Neue',Arial,sans-serif;cursor:pointer}\n    .rb20 .q20fp{display:block;text-align:center;color:#00a2ff;font-size:13px;margin:10px 0 0;cursor:pointer}\n    .rb20 .q20dv{text-align:center;padding:30px 10px 10px}\n    .rb20 .q20dv h2{font-size:15px;font-weight:700;text-transform:uppercase;margin:0 0 12px;color:#fff;letter-spacing:.3px}\n    .rb20 .q20st{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}\n    .rb20 .q20st img{height:34px;border-radius:5px}\n    .rb20 .q20st img.q20bx{border:1px solid #9f9e9e;box-sizing:border-box}\n    .rb20 .q20ft{background:#191919;margin-top:20px;padding:18px 12px 20px;text-align:center}\n    .rb20 .q20ft .q20fl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;margin-bottom:12px}\n    .rb20 .q20ft .q20fl a{color:#b8b8b8;font-size:15px;font-weight:300;cursor:pointer}\n    .rb20 .q20ft .q20fl a.q20pv{color:#00a2ff}\n    .rb20 .q20ft p{font-size:11px;color:#b8b8b8;margin:0;line-height:1.5}\n  </style>";
function rbxSignup2020(addr) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${RBX20_CSS}<div class="rb20"><div class="q20top"><button class="q20lgb" id="q20tg">${FL_I18N.L("WEB_AND_LOG_IN")}</button></div>
      <span class="q20logo" title="Roblox"></span>
      <div class="q20pn q20lp" id="q20lp"><h3>${FL_I18N.L("WEB_AND_LOGIN_TO_ROBLOX")}</h3>
        <input class="q20in" id="q20lu" placeholder="Username/Email/Phone" autocomplete="off" spellcheck="false"><input class="q20in" id="q20lpw" type="password" placeholder="Password" autocomplete="off">
        <div class="q20v" id="q20le"></div><button class="q20lb" id="q20li">${FL_I18N.L("WEB_AND_LOG_IN")}</button><a class="q20fp" id="q20fg">${FL_I18N.L("WEB_AND_FORGOT_PASSWORD_OR_USERNAME")}</a></div>
      <div class="q20pn" id="q20sp"><h3>${FL_I18N.L("WEB_AND_SIGN_UP_AND_START_HAVING")}</h3>
        <label class="q20l">${FL_I18N.L("KID_EVENTS_BIRTHDAY")}</label><div class="q20bd" id="q20bdb"><select class="q20mo" id="q20m"><option value="0">${FL_I18N.L("WEB_AND_MONTH")}</option>${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, index) => `<option value="${index + 1}">${label}</option>`).join("")}</select><select class="q20dy" id="q20d"><option value="0">${FL_I18N.L("WEB_AND_DAY")}</option>${Array.from(
    {
      length: 31,
    },
    (label, index) => `<option>${index + 1}</option>`,
  ).join("")}</select><select class="q20yr" id="q20y"><option value="0">${FL_I18N.L("WEB_AND_YEAR")}</option>${Array.from(
    {
      length: 100,
    },
    (label, index) => year - index,
  )
    .map((label) => `<option>${label}</option>`)
    .join(
      "",
    )}</select></div>
        <div class="q20v" id="q20vb"></div>
        <input class="q20in" id="q20n" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Username"><div class="q20hint">${FL_I18N.L("WEB_AND_DON_T_USE_YOUR_REAL")}</div><div class="q20v" id="q20vn"></div>
        <input class="q20in" id="q20a" type="password" maxlength="200" autocomplete="off" placeholder="Password"><div class="q20v" id="q20va"></div>
        <label class="q20l">${FL_I18N.L("WAR_AND_GENDER_2")}</label><div class="q20gb" id="q20gb"><div class="q20g q20f" id="q20gf"><i></i></div><div class="q20g q20m" id="q20gm"><i></i></div></div>
        <div class="q20leg">${FL_I18N.L("WEB_AND_BY_CLICKING_SIGN_UP_YOU")} <a>${FL_I18N.L("WEB_AND_TERMS_OF_USE")}</a> ${FL_I18N.L("WEB_AND_INCLUDING_THE_ARBITRATION_CLAUSE_AND")} <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a></div>
        <button class="q20su" id="q20go">${FL_I18N.L("WEB_AND_SIGN_UP")}</button></div>
      <div class="q20dv"><h2>${FL_I18N.L("WEB_AND_ROBLOX_ON_YOUR_DEVICE")}</h2><div class="q20st"><img src="social/roblox/2020-apple.svg" alt=""><img src="social/roblox/2020-google.svg" alt=""><img src="social/roblox/2020-amazon.png" alt=""><img class="q20bx" src="social/roblox/2020-xbox.png" alt=""><img src="social/roblox/2020-microsoft.svg" alt=""></div></div>
      <div class="q20ft"><div class="q20fl"><a>${FL_I18N.L("WEB_AND_ABOUT_US")}</a><a>${FL_I18N.L("AVATAR_AND_JOBS")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_BLOG")}</a><a>${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</a><a>${FL_I18N.L("WEB_AND_GIFT_CARDS")}</a><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a class="q20pv">${FL_I18N.L("NAME_FAMILY_PRIVACY")}</a></div>
        <p>&copy;${FL_I18N.L("WEB_AND_ROBLOX_CORPORATION_ROBLOX_THE_ROBLOX", { SOC_YEAR: socYear() })}</p></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  let step = 0;
  byId("q20tg").onclick = () => {
    play("choice");
    const open = !byId("q20lp").classList.contains("q20open");
    byId("q20lp").classList.toggle("q20open", open);
    byId("q20sp").style.display = open ? "none" : "";
    byId("q20tg").textContent = open ? L("WEB_AND_SIGN_UP") : L("WEB_AND_LOG_IN");
  };
  pwAutofill(byId("q20lpw"), [byId("q20lpw")], 200);
  byId("q20fg").onclick = () => {
    play("choice");
    byId("q20le").textContent = L("WEB_AND_CHECK_YOUR_EMAIL_TO_RESET");
  };
  byId("q20li").onclick = () => {
    play("choice");
    const loginErr = byId("q20le");
    loginErr.textContent = "";
    const user = String(byId("q20lu").value || "")
      .trim()
      .toLowerCase();
    const pw = byId("q20lpw").value;
    if (!user || !pw) {
      loginErr.textContent = L("WEB_AND_USERNAME_AND_PASSWORD_ARE_REQUIRED");
      return;
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "roblox" &&
        !state.social[other].stranger &&
        (String(state.social[other].handle || "").toLowerCase() === user ||
          String(state.social[other].email || "").toLowerCase() === user),
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        loginErr.textContent = L("WEB_AND_ACCOUNT_HAS_BEEN_LOCKED");
      } else {
        openSocialAccount(found);
      }
    } else {
      loginErr.textContent = L("WEB_AND_INCORRECT_USERNAME_OR_PASSWORD");
    }
  };
  const setHint = (row, hintId, text) => {
    byId(hintId).textContent = text || "";
    if (row) {
      byId(row).classList.toggle("q20bad", !!text);
    }
    return !text;
  };
  const updateDay = () =>
    setHint(
      "q20bdb",
      "q20vb",
      +byId("q20m").value && +byId("q20d").value && +byId("q20y").value ? "" : L("WEB_AND_INVALID_BIRTHDAY"),
    );
  const checkName = () => {
    const name = String(byId("q20n").value || "");
    const hint =
      name.length < 3 || name.length > 20
        ? L("WEB_AND_USERNAMES_CAN_BE_3_TO")
        : /^[A-Za-z0-9_]+$/.test(name)
          ? /^_|_$/.test(name)
            ? "Username can't start or end with _."
            : (name.match(/_/g) || []).length > 1
              ? "Usernames can have at most one _."
              : isBadName(name)
                ? L("WEB_AND_USERNAME_NOT_APPROPRIATE_FOR_ROBLOX")
                : ((candidate) => {
                      const owner = npcOwner("roblox", candidate);
                      return (
                        (!owner || !!owner.sold) &&
                        !Object.keys(state.social).some(
                          (other) =>
                            socBase(other) === "roblox" &&
                            String(state.social[other].handle || "").toLowerCase() === candidate,
                        )
                      );
                    })(name.toLowerCase())
                  ? ""
                  : L("WEB_AND_THIS_USERNAME_IS_ALREADY_IN")
          : "Only a-z, A-Z, 0-9, and _ are allowed.";
    return setHint("q20n", "q20vn", hint);
  };
  const checkEmail = () => {
    const pw = byId("q20a").value;
    const hint =
      pw.length < 8
        ? L("WEB_AND_PASSWORD_MUST_BE_AT_LEAST")
        : pw.toLowerCase() === String(byId("q20n").value || "").toLowerCase()
          ? L("WEB_AND_PASSWORD_SHOULDN_T_MATCH_USERNAME")
          : /^(.)\1+$|^(password|12345678|abcdefgh|qwertyui)/i.test(pw)
            ? L("WEB_AND_PLEASE_CREATE_A_MORE_COMPLEX")
            : "";
    return setHint("q20a", "q20va", hint);
  };
  ["q20m", "q20d", "q20y"].forEach((id) => (byId(id).onchange = updateDay));
  byId("q20n").onblur = checkName;
  byId("q20a").onblur = checkEmail;
  pwAutofill(byId("q20a"), [byId("q20a")], 200);
  [
    ["q20gf", 3],
    ["q20gm", 2],
  ].forEach(
    ([id, value]) =>
      (byId(id).onclick = () => {
        play("choice");
        step = step === value ? 0 : value;
        byId("q20gf").classList.toggle("q20sel", step === 3);
        byId("q20gm").classList.toggle("q20sel", step === 2);
      }),
  );
  byId("q20go").onclick = () => {
    play("choice");
    if (![updateDay(), checkName(), checkEmail()].every(Boolean)) {
      return;
    }
    const email = addr || (emails[0] && emails[0].addr);
    const handle = byId("q20n").value.toLowerCase();
    const pw = byId("q20a").value;
    const key = rbxNewKey();
    socialSignup(key, email, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 7. ROBLOX 2018 SIGN-UP PAGE
// =================================================================================================
const RBX18_CSS =
  "<style>\n    @font-face{font-family:'SSP14';font-weight:400;src:url(social/roblox/ssp400.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:600;src:url(social/roblox/ssp600.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:700;src:url(social/roblox/ssp700.woff) format('woff')}\n    .rb18{background:#fff;color:#474747;font-family:'SSP14','Source Sans Pro',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.25;min-height:100%}\n    .rb18 .q18hero{background:#3d6e8e url(social/roblox/2018-roller.jpg) center/cover no-repeat;padding-bottom:18px}\n    .rb18 .q18nav{background:rgba(0,0,0,.35);height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 10px}\n    .rb18 .q18nav img{width:36px;height:36px}\n    .rb18 .q18tg{border:1px solid #fff;border-radius:3px;color:#fff;background:transparent;font:400 15px 'SSP14','Source Sans Pro',sans-serif;padding:6px 12px;cursor:pointer}\n    .rb18 .q18lf{background:rgba(0,0,0,.35);padding:4px 12px 12px;display:none}\n    .rb18 .q18lf.q18open{display:block}\n    .rb18 .q18lf .q18fc{margin:8px 0 0}\n    .rb18 .q18lb{display:block;width:100%;height:34px;margin-top:8px;background:#00b259;border:1px solid transparent;color:#fff;font:400 14px 'SSP14','Source Sans Pro',sans-serif;border-radius:3px;cursor:pointer}\n    .rb18 .q18fp{display:block;text-align:center;color:#fff;font-size:13px;margin-top:8px;cursor:pointer}\n    .rb18 .q18le{color:#ffb3b3;font-size:13px;text-align:center;min-height:16px;margin-top:6px}\n    .rb18 .q18tag{display:block;width:88%;max-width:332px;height:94px;margin:22px auto 16px;background:url(social/roblox/2018-tagline.svg) center/contain no-repeat}\n    .rb18 .q18box{background:rgba(255,255,255,.95);margin:0 12px;padding:15px}\n    .rb18 .q18box h3{font-size:22px;font-weight:400;text-align:center;margin:5px 0 12px;color:#191919}\n    .rb18 .q18fc{display:block;width:100%;height:34px;padding:6px 12px;font:16px 'SSP14','Source Sans Pro',sans-serif;line-height:1.25;color:#555;background:#fff;border:1px solid #ccc;border-radius:3px;box-shadow:inset 0 1px 1px rgba(0,0,0,.075);box-sizing:border-box}\n    .rb18 .q18fc.q18bad{border-color:#d86868}\n    .rb18 .q18fc.q18good{border-color:#02b757}\n    .rb18 .q18fake{height:auto;padding:6px 10px 8px}\n    .rb18 .q18fake label{display:block;font-size:18px;font-weight:300;color:#191919;margin-bottom:4px}\n    .rb18 .q18bd{display:flex;gap:5px}\n    .rb18 .q18bd select{flex:1;height:32px;border:1px solid #ccc;border-radius:3px;background:#fff;color:#191919;font:15px 'SSP14','Source Sans Pro',sans-serif;padding:0 4px;min-width:0}\n    .rb18 .q18bd select.q18dd{flex:.7}\n    .rb18 .q18v{height:20px;color:#d86868;font-size:13px;margin:3px 0 4px}\n    .rb18 .q18gd{display:flex;align-items:center;height:46px;padding:0 10px}\n    .rb18 .q18gd label{font-size:18px;font-weight:300;color:#191919;width:75px}\n    .rb18 .q18gc{width:32px;height:32px;border-radius:16px;border:1px solid #b8b8b8;margin:0 10%;display:grid;place-items:center;cursor:pointer;box-sizing:border-box}\n    .rb18 .q18gc i{display:block;width:22px;height:26px;background-repeat:no-repeat;background-position:0 0}\n    .rb18 .q18gc.q18f i{background-image:url(social/roblox/2018-female.png)}\n    .rb18 .q18gc.q18m i{background-image:url(social/roblox/2018-male.png)}\n    .rb18 .q18gc.q18f.q18sel{border-color:#d86868}\n    .rb18 .q18gc.q18f.q18sel i{background-position:-24px 0}\n    .rb18 .q18gc.q18m.q18sel{border-color:#00a2ff}\n    .rb18 .q18gc.q18m.q18sel i{background-position:-22px 0}\n    .rb18 .q18legal{font-size:14px;color:#474747;display:flex;gap:8px;align-items:flex-start;margin:4px 0 6px;line-height:1.4}\n    .rb18 .q18legal input{width:18px;height:18px;margin:1px 0 0;flex:none}\n    .rb18 .q18legal a{color:#00a2ff}\n    .rb18 .q18su{display:block;width:100%;height:40px;margin-top:6px;background:#02b757;border:1px solid #02b757;color:#fff;font:400 18px 'SSP14','Source Sans Pro',sans-serif;border-radius:3px;cursor:pointer}\n    .rb18 .q18su:active{background:#3fc679}\n    .rb18 .q18sec{padding:24px 18px 6px;text-align:center}\n    .rb18 .q18sec h1{color:#00a2ff;font-size:30px;font-weight:400;margin:0 0 10px}\n    .rb18 .q18sec h2{color:#191919;font-size:26px;font-weight:400;margin:0 0 10px}\n    .rb18 .q18sec p{font-size:17px;font-weight:300;line-height:1.4;text-align:justify;margin:0 0 14px}\n    .rb18 .q18dev{display:block;width:84%;max-width:320px;margin:0 auto 12px}\n    .rb18 .q18st{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:6px}\n    .rb18 .q18st img{height:34px}\n    .rb18 .q18ft{border-top:1px solid #e3e3e3;margin-top:14px;padding:16px 10px 18px;text-align:center}\n    .rb18 .q18ft .q18fl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;margin-bottom:12px}\n    .rb18 .q18ft .q18fl a{color:#b8b8b8;font-size:18px;font-weight:300;cursor:pointer}\n    .rb18 .q18ft .q18fl a.q18pv{color:#00a2ff}\n    .rb18 .q18ft p{font-size:11px;color:#b8b8b8;margin:0;line-height:1.5}\n  </style>";
function rbxSignup2018(addr) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${RBX18_CSS}<div class="rb18"><div class="q18hero">
      <div class="q18nav"><img src="social/roblox/2018-logo.png" alt="Roblox Logo"><button class="q18tg" id="q18tg">${FL_I18N.L("WEB_AND_LOG_IN")}</button></div>
      <div class="q18lf" id="q18lf"><input class="q18fc" id="q18lu" placeholder="Username" autocomplete="off" spellcheck="false"><input class="q18fc" id="q18lp" type="password" placeholder="Password" autocomplete="off">
        <button class="q18lb" id="q18li">${FL_I18N.L("WEB_AND_LOG_IN")}</button><div class="q18le" id="q18le"></div><a class="q18fp" id="q18fg">${FL_I18N.L("WEB_AND_FORGOT_USERNAME_PASSWORD")}</a></div>
      <span class="q18tag" title="Roblox"></span>
      <div class="q18box"><h3>${FL_I18N.L("WEB_AND_SIGN_UP_AND_START_HAVING")}</h3>
        <div class="q18fc q18fake" id="q18bdb"><label>${FL_I18N.L("KID_EVENTS_BIRTHDAY")}</label><div class="q18bd"><select id="q18m"><option value="0">${FL_I18N.L("WEB_AND_MONTH")}</option>${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, index) => `<option value="${index + 1}">${label}</option>`).join("")}</select><select class="q18dd" id="q18d"><option value="0">${FL_I18N.L("WEB_AND_DAY")}</option>${Array.from(
    {
      length: 31,
    },
    (label, index) => `<option>${index + 1}</option>`,
  ).join("")}</select><select id="q18y"><option value="0">${FL_I18N.L("WEB_AND_YEAR")}</option>${Array.from(
    {
      length: 100,
    },
    (label, index) => year - index,
  )
    .map((label) => `<option>${label}</option>`)
    .join(
      "",
    )}</select></div></div>
        <p class="q18v" id="q18vb"></p>
        <input class="q18fc" id="q18n" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Username (don't use your real name)"><p class="q18v" id="q18vn"></p>
        <input class="q18fc" id="q18a" type="password" maxlength="200" autocomplete="off" placeholder="Password (minimum length 8)"><p class="q18v" id="q18va"></p>
        <input class="q18fc" id="q18c" type="password" maxlength="200" autocomplete="off" placeholder="Confirm Password"><p class="q18v" id="q18vc"></p>
        <div class="q18fc q18fake q18gd" id="q18gb"><label>${FL_I18N.L("WAR_AND_GENDER_2")}</label><div class="q18gc q18f" id="q18gf"><i></i></div><div class="q18gc q18m" id="q18gm"><i></i></div></div>
        <p class="q18v" id="q18vg"></p>
        <div class="q18legal"><input type="checkbox" id="q18tos"><label for="q18tos">${FL_I18N.L("WEB_AND_BY_CLICKING")} <b>${FL_I18N.L("WEB_AND_SIGN_UP")}</b>${FL_I18N.L("WEB_AND_YOU_ARE_AGREEING_TO_THE")} <a>${FL_I18N.L("WEB_AND_TERMS_OF_USE")}</a> and <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a></label></div>
        <p class="q18v" id="q18vt"></p>
        <button class="q18su" id="q18go">${FL_I18N.L("WEB_AND_SIGN_UP")}</button></div></div>
      <div class="q18sec"><h1>${FL_I18N.L("WEB_AND_WHAT_IS_ROBLOX")}</h1><p>${FL_I18N.L("WEB_AND_ROBLOX_IS_THE_BEST_PLACE")}</p></div>
      <div class="q18sec"><h2>${FL_I18N.L("WEB_AND_ROBLOX_ON_YOUR_DEVICE_2")}</h2><p>${FL_I18N.L("WEB_AND_YOU_CAN_ACCESS_ROBLOX_ON")}</p>
        <img class="q18dev" src="social/roblox/2018-devices.png" alt=""><div class="q18st">${["apple", "google", "amazon", "xbox", "windows"].map((avatar) => `<img src="social/roblox/2018-${avatar}.png" alt="">`).join("")}</div></div>
      <div class="q18ft"><div class="q18fl"><a>${FL_I18N.L("WEB_AND_ABOUT_US")}</a><a>${FL_I18N.L("AVATAR_AND_JOBS")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_BLOG")}</a><a>${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</a><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a class="q18pv">${FL_I18N.L("NAME_FAMILY_PRIVACY")}</a></div>
        <p>&copy;${FL_I18N.L("WEB_AND_2017_ROBLOX_CORPORATION_ROBLOX_THE")}</p></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  let gender = 0;
  byId("q18tg").onclick = () => {
    play("choice");
    byId("q18lf").classList.toggle("q18open");
  };
  pwAutofill(byId("q18lp"), [byId("q18lp")], 200);
  byId("q18fg").onclick = () => {
    play("choice");
    byId("q18le").textContent = L("WEB_AND_CHECK_YOUR_EMAIL_TO_RECOVER");
  };
  byId("q18li").onclick = () => {
    play("choice");
    const loginErr = byId("q18le");
    loginErr.textContent = "";
    const user = String(byId("q18lu").value || "")
      .trim()
      .toLowerCase();
    const pw = byId("q18lp").value;
    if (!user || !pw) {
      loginErr.textContent = L("WEB_AND_USERNAME_AND_PASSWORD_ARE_REQUIRED");
      return;
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "roblox" &&
        !state.social[other].stranger &&
        String(state.social[other].handle || "").toLowerCase() === user,
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        loginErr.textContent = L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_BANNED");
      } else {
        openSocialAccount(found);
      }
    } else {
      loginErr.textContent = L("WEB_AND_INCORRECT_USERNAME_OR_PASSWORD");
    }
  };
  const setHint = (id, hintId, text) => {
    byId(hintId).textContent = text || "";
    if (id) {
      byId(id).classList.toggle("q18bad", !!text);
      byId(id).classList.toggle("q18good", !text);
    }
    return !text;
  };
  const updateDay = () =>
    setHint(
      "q18bdb",
      "q18vb",
      +byId("q18m").value && +byId("q18d").value && +byId("q18y").value ? "" : L("WEB_AND_INVALID_BIRTHDAY_2"),
    );
  const checkName = () => {
    const name = String(byId("q18n").value || "");
    const hint =
      name.length < 3 || name.length > 20
        ? L("WEB_AND_USERNAMES_CAN_BE_3_TO")
        : /^[A-Za-z0-9_]+$/.test(name)
          ? /^_|_$/.test(name)
            ? "Username can't start or end with _."
            : (name.match(/_/g) || []).length > 1
              ? "Usernames can have at most one _."
              : isBadName(name)
                ? L("WEB_AND_USERNAME_NOT_APPROPRIATE_FOR_ROBLOX")
                : ((candidate) => {
                      const owner = npcOwner("roblox", candidate);
                      return (
                        (!owner || !!owner.sold) &&
                        !Object.keys(state.social).some(
                          (other) =>
                            socBase(other) === "roblox" &&
                            String(state.social[other].handle || "").toLowerCase() === candidate,
                        )
                      );
                    })(name.toLowerCase())
                  ? ""
                  : L("WEB_AND_THIS_USERNAME_IS_ALREADY_IN")
          : "Only a-z, A-Z, 0-9, and _ are allowed.";
    return setHint("q18n", "q18vn", hint);
  };
  const checkEmail = () => {
    const pw = byId("q18a").value;
    const hint =
      pw.length < 8
        ? L("WEB_AND_PASSWORDS_MUST_BE_AT_LEAST")
        : pw.toLowerCase() === String(byId("q18n").value || "").toLowerCase()
          ? L("WEB_AND_PASSWORD_SHOULDN_T_MATCH_USERNAME")
          : /^(.)\1+$|^(password|12345678|abcdefgh|qwertyui)/i.test(pw)
            ? L("WEB_AND_PLEASE_CREATE_A_MORE_COMPLEX")
            : "";
    return setHint("q18a", "q18va", hint);
  };
  const checkExtra = () =>
    setHint(
      "q18c",
      "q18vc",
      byId("q18c").value && byId("q18c").value === byId("q18a").value ? "" : L("WEB_AND_PASSWORDS_DO_NOT_MATCH"),
    );
  const checkGender = () => setHint("q18gb", "q18vg", gender ? "" : L("WEB_AND_GENDER_IS_REQUIRED"));
  ["q18m", "q18d", "q18y"].forEach((id) => (byId(id).onchange = updateDay));
  byId("q18n").onblur = checkName;
  byId("q18a").onblur = checkEmail;
  byId("q18c").oninput = checkExtra;
  pwAutofill(byId("q18a"), [byId("q18a"), byId("q18c")], 200);
  [
    ["q18gf", 3],
    ["q18gm", 2],
  ].forEach(
    ([id, value]) =>
      (byId(id).onclick = () => {
        play("choice");
        gender = value;
        byId("q18gf").classList.toggle("q18sel", value === 3);
        byId("q18gm").classList.toggle("q18sel", value === 2);
        checkGender();
      }),
  );
  byId("q18go").onclick = () => {
    play("choice");
    const valid = [updateDay(), checkName(), checkEmail(), checkExtra(), checkGender()].every(Boolean);
    const agreed = byId("q18tos").checked;
    byId("q18vt").textContent = agreed ? "" : L("WEB_AND_PLEASE_AGREE_TO_OUR_TERMS");
    if (!valid || !agreed) {
      return;
    }
    const email = addr || (emails[0] && emails[0].addr);
    const handle = byId("q18n").value.toLowerCase();
    const pw = byId("q18a").value;
    const key = rbxNewKey();
    socialSignup(key, email, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 8. ROBLOX 2017 LOG-IN AND SIGN-UP PAGES
// =================================================================================================
const RBX17_CSS =
  "<style>\n    @font-face{font-family:'SSP14';font-weight:400;src:url(social/roblox/ssp400.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:600;src:url(social/roblox/ssp600.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:700;src:url(social/roblox/ssp700.woff) format('woff')}\n    .rb17{background:#fff;color:#343434;font-family:'SSP14','Source Sans Pro',Arial,Helvetica,sans-serif;font-size:14px;line-height:1.428;min-height:100%}\n    .rb17 .q17hd{background:#0074bd;height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 8px}\n    .rb17 .q17hd i{display:block;width:118px;height:30px;background:url(social/roblox/2017-logo.svg) 0 0/118px 30px no-repeat}\n    .rb17 .q17hd span{color:#fff;font-size:16px;padding:6px 9px;cursor:pointer}\n    .rb17 .q17bd{padding:10px 14px 0}\n    .rb17 h1{font-size:30px;font-weight:700;color:#363636;letter-spacing:-2px;margin:4px 0 12px;line-height:1.1}\n    .rb17 .q17tb td{padding:0 0 14px}\n    .rb17 .q17lbl{font-size:14px;font-weight:600;color:#343434;padding-right:5px !important;white-space:nowrap}\n    .rb17 .q17in{width:100%;height:21px;border:1px solid #a7a7a7;padding:0 3px;font:12px Arial,sans-serif;color:#000;background:#fff;box-sizing:border-box}\n    .rb17 .q17row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px}\n    .rb17 .q17fp{font-size:12px;color:#095fb5;cursor:pointer;line-height:34px}\n    .rb17 .q17bm{display:inline-block;height:34px;padding:1px 13px 3px;min-width:62px;font:400 20px/1.3em 'SSP14','Source Sans Pro',Arial,sans-serif;color:#fff;border:1px solid;cursor:pointer;background-repeat:repeat-x;background-position:left -96px;box-sizing:border-box}\n    .rb17 .q17blue{border-color:#0852b7;background-color:#0852b7;background-image:url(social/roblox/2017-blue.png)}\n    .rb17 .q17gray{border-color:#565656;background-color:#565656;background-image:url(social/roblox/2017-gray.png)}\n    .rb17 .q17green{border-color:#007001;background-color:#007001;background-image:url(social/roblox/2014-green.png)}\n    .rb17 .q17bs{display:inline-block;height:20px;padding:1px 7px 0;min-width:40px;font:400 14px/18px 'SSP14','Source Sans Pro',Arial,sans-serif;color:#fff;border:1px solid #0852b7;background:#0852b7 url(social/roblox/2017-blue.png) left -160px repeat-x;cursor:pointer;box-sizing:border-box;vertical-align:middle}\n    .rb17 .q17fb{display:inline-block;margin:6px 0 4px;height:25px;padding:7px 8px 0;background:url(social/roblox/2017-fbmid.png) left top repeat-x;color:#fff;font-size:12px;line-height:14px;cursor:pointer;box-sizing:border-box;border-radius:2px}\n    .rb17 .q17w{color:#d86868;font-size:12px;min-height:16px}\n    .rb17 .q17div{border-bottom:1px solid #ccc;padding-bottom:12px}\n    .rb17 .q17su{text-align:center;padding:12px 0 14px;border-bottom:1px solid #ccc}\n    .rb17 .q17su p{font-size:12px;margin:0 0 5px}\n    .rb17 .q17su h2,.rb17 .q17ga h2{font-size:22px;font-weight:400;letter-spacing:-1px;color:#343434;margin:0 0 8px;line-height:1.2}\n    .rb17 .q17ga{padding:14px 0 6px}\n    .rb17 .q17ga p{font-size:16px;margin:0;line-height:1.6}\n    .rb17 .q17fl{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 16px;padding:14px 10px 4px;border-top:1px solid #e3e3e3;margin-top:14px}\n    .rb17 .q17fl a{color:#b8b8b8;font-size:18px;font-weight:400;cursor:pointer}\n    .rb17 .q17fl a.q17pv{color:#00a2ff}\n    .rb17 .q17cp{text-align:center;font-size:10px;color:#b8b8b8;padding:6px 0 16px}\n    .rb17 select{height:24px;border:1px solid #a7a7a7;font:13px Arial,sans-serif;color:#000;background:#fff;margin-right:4px}\n    .rb17 .q17gd{display:flex;gap:14px;font-size:14px}\n    .rb17 .q17ds{font-size:12px;color:#757575;margin:2px 0 10px}\n    .rb17 .q17fh{font-size:14px;font-weight:600;margin:0 0 3px}\n  </style>";
function rbxFoot17() {
  return `<div class="q17fl"><a>${FL_I18N.L("WEB_AND_ABOUT_US")}</a><a>${FL_I18N.L("AVATAR_AND_JOBS")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_BLOG")}</a><a>${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</a><a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a><a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")}</a><a class="q17pv">${FL_I18N.L("NAME_FAMILY_PRIVACY")}</a></div><div class="q17cp">&copy;${FL_I18N.L("WEB_AND_2016_ROBLOX_CORPORATION")}</div>`;
}
function rbxLogin2017(addr) {
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${RBX17_CSS}<div class="rb17"><div class="q17hd"><i></i><div><span id="q17hl">${FL_I18N.L("WEB_AND_LOG_IN")}</span><span id="q17hs">${FL_I18N.L("WEB_AND_SIGN_UP")}</span></div></div><div class="q17bd">
      <h1>${FL_I18N.L("WEB_AND_LOGIN_TO_ROBLOX_2")}</h1>
      <div class="q17div"><table class="q17tb" style="width:100%;border-collapse:collapse"><tr><td class="q17lbl">${FL_I18N.L("WEB_AND_USERNAME")}</td><td><input class="q17in" id="q17u" autocomplete="off" spellcheck="false"></td></tr>
        <tr><td class="q17lbl">${FL_I18N.L("BANKING_AND_PASSWORD")}</td><td><input class="q17in" id="q17p" type="password" autocomplete="off"></td></tr></table>
        <div class="q17w" id="q17w"></div>
        <div class="q17row"><a class="q17fp" id="q17fg">${FL_I18N.L("SOCIAL_ACCOUNTS_FORGOT_YOUR_PASSWORD")}</a><div><a class="q17bm q17blue" id="q17in">${FL_I18N.L("WEB_AND_SIGN_IN")}</a> <a class="q17bm q17gray" id="q17cx">${FL_I18N.L("MILEV_RANGERS_CANCEL")}</a></div></div>
        <a class="q17fb" id="q17fb">${FL_I18N.L("WEB_AND_SIGN_IN_WITH_FACEBOOK")}</a></div>
      <div class="q17su"><p>${FL_I18N.L("WEB_AND_NOT_A_MEMBER")}</p><h2>${FL_I18N.L("WEB_AND_SIGN_UP_TO_BUILD")} &amp; ${FL_I18N.L("JOBS_AND_MAKE_FRIENDS")}</h2><a class="q17bm q17green" id="q17go">${FL_I18N.L("WEB_AND_SIGN_UP")}</a></div>
      <div class="q17ga"><h2>${FL_I18N.L("WEB_AND_YOU_DON_T_NEED_AN")}</h2><p>${FL_I18N.L("WEB_AND_YOU_CAN_START_PLAYING_RIGHT")} <a class="q17bs" id="q17gs">${FL_I18N.L("WEB_AND_PLAY_AS_GUEST")}</a></p></div></div>${rbxFoot17()}</div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("q17w");
  pwAutofill(byId("q17p"), [byId("q17p")], 20);
  byId("q17in").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const user = String(byId("q17u").value || "")
      .trim()
      .toLowerCase();
    const pw = byId("q17p").value;
    if (!user) {
      msgBox.textContent = L("WEB_AND_YOU_MUST_ENTER_A_USERNAME");
      return;
    }
    if (!pw) {
      msgBox.textContent = L("WEB_AND_YOU_MUST_ENTER_A_PASSWORD");
      return;
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "roblox" &&
        !state.social[other].stranger &&
        String(state.social[other].handle || "").toLowerCase() === user,
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        msgBox.textContent = L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_BANNED");
      } else {
        openSocialAccount(found);
      }
    } else {
      msgBox.textContent = L("WEB_AND_YOUR_USERNAME_OR_PASSWORD_IS");
    }
  };
  byId("q17cx").onclick = () => {
    play("choice");
    openSocial();
  };
  byId("q17fg").onclick = () => {
    play("choice");
    msgBox.textContent = L("WEB_AND_CHECK_YOUR_EMAIL_FOR_A");
  };
  byId("q17go").onclick = byId("q17hs").onclick = () => {
    play("choice");
    rbxSignup2017(addr);
  };
  byId("q17hl").onclick = () => {
    play("choice");
    byId("q17u").focus();
  };
  byId("q17gs").onclick = () => {
    play("choice");
    say(L("WEB_AND_I_PLAYED_ROBLOX_AS_A"));
    fx(
      {
        Happiness: rint(1, 4),
      },
      "",
    );
    notice(
      L("WEB_AND_GUEST_MODE"),
      L("WEB_AND_YOU_PLAYED_A_FEW_ROBLOX"),
      null,
      true,
    );
  };
  byId("q17fb").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const emails = (state.emails || []).filter((email) => !email.hacked);
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "facebook" && !state.social[other].stranger && !state.social[other].banned,
    );
    if (!found) {
      msgBox.textContent = L("WEB_AND_YOU_NEED_A_FACEBOOK_ACCOUNT");
      return;
    }
    const oldAccount = state.social[found];
    const pname = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
    const mailAddr = oldAccount.email || addr || (emails[0] && emails[0].addr);
    let handle =
      handleOf(found)
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 20) || pname;
    if (
      handle.length < 3 ||
      !((candidate) => {
        const owner = npcOwner("roblox", candidate);
        return (
          (!owner || !!owner.sold) &&
          !Object.keys(state.social).some(
            (other) =>
              socBase(other) === "roblox" &&
              String(state.social[other].handle || "").toLowerCase() === candidate,
          )
        );
      })(handle)
    ) {
      handle = `${handle.slice(0, 15)}${rint(10, 9999)}`;
    }
    const key = rbxNewKey();
    socialSignup(key, mailAddr, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pwOf(found);
      account.pwY = socYear();
      account.handle = handle;
      account.viaFacebook = true;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
function rbxSignup2017(addr) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => rbxLogin2017(addr);
  sList.innerHTML = `${RBX17_CSS}<div class="rb17"><div class="q17hd"><i></i><div><span id="q17hl">${FL_I18N.L("WEB_AND_LOG_IN")}</span><span>${FL_I18N.L("WEB_AND_SIGN_UP")}</span></div></div><div class="q17bd">
      <h1>${FL_I18N.L("WEB_AND_SIGN_UP_TO_BUILD")} &amp; ${FL_I18N.L("JOBS_AND_MAKE_FRIENDS")}</h1>
      <div class="q17fh">${FL_I18N.L("KID_EVENTS_BIRTHDAY")}</div><div><select id="q17m"><option value="0">${FL_I18N.L("WEB_AND_MONTH")}</option>${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, index) => `<option value="${index + 1}">${label}</option>`).join("")}</select><select id="q17d"><option value="0">${FL_I18N.L("WEB_AND_DAY")}</option>${Array.from(
    {
      length: 31,
    },
    (label, index) => `<option>${index + 1}</option>`,
  ).join("")}</select><select id="q17y"><option value="0">${FL_I18N.L("WEB_AND_YEAR")}</option>${Array.from(
    {
      length: 100,
    },
    (label, index) => year - index,
  )
    .map((label) => `<option>${label}</option>`)
    .join(
      "",
    )}</select></div>
      <div class="q17ds">${FL_I18N.L("WEB_AND_ENTER_YOUR_BIRTHDAY_FOR_A")}</div>
      <div class="q17fh">${FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME")}</div><input class="q17in" id="q17n" maxlength="20" autocomplete="off" spellcheck="false"><div class="q17ds">${FL_I18N.L("WEB_AND_3_20_ALPHANUMERIC_CHARACTERS_NO")}</div>
      <div class="q17fh">${FL_I18N.L("BANKING_AND_PASSWORD_2")}</div><input class="q17in" id="q17a" type="password" maxlength="20" autocomplete="off"><div class="q17ds">${FL_I18N.L("WEB_AND_8_20_CHARACTERS_MINIMUM_OF")} &amp; 1 number</div>
      <div class="q17fh">${FL_I18N.L("WAR_AND_GENDER_2")}</div><div class="q17gd"><label><input type="radio" name="q17gen" value="m"> ${FL_I18N.L("WAR_AND_MALE")}</label><label><input type="radio" name="q17gen" value="f"> ${FL_I18N.L("WAR_AND_FEMALE")}</label></div>
      <div class="q17w" id="q17sw" style="margin-top:8px"></div>
      <a class="q17bm q17green" id="q17mk" style="width:100%;text-align:center;margin-top:4px">${FL_I18N.L("WEB_AND_SIGN_UP")}</a></div>${rbxFoot17()}</div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("q17sw");
  byId("q17hl").onclick = () => {
    play("choice");
    rbxLogin2017(addr);
  };
  pwAutofill(byId("q17a"), [byId("q17a")], 20);
  byId("q17mk").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const user = String(byId("q17n").value || "");
    const pw = byId("q17a").value;
    const letters = (pw.match(/[A-Za-z]/g) || []).length;
    const digits = (pw.match(/[0-9]/g) || []).length;
    const lower = user.toLowerCase();
    if (!+byId("q17m").value || !+byId("q17d").value || !+byId("q17y").value) {
      msgBox.textContent = L("WEB_AND_BIRTHDAY_IS_REQUIRED");
      return;
    }
    if (!/^[A-Za-z0-9]{3,20}$/.test(user)) {
      msgBox.textContent = L("WEB_AND_USERNAMES_CAN_BE_3_TO_2");
      return;
    }
    if (isBadName(user)) {
      msgBox.textContent = L("WEB_AND_USERNAME_NOT_APPROPRIATE_FOR_ROBLOX_2");
      return;
    }
    const found = npcOwner("roblox", lower);
    if (
      (found && !found.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "roblox" && String(state.social[other].handle || "").toLowerCase() === lower,
      )
    ) {
      msgBox.textContent = L("WEB_AND_THIS_USERNAME_IS_ALREADY_IN");
      return;
    }
    if (pw.length < 8 || pw.length > 20 || letters < 4 || digits < 1 || /\s/.test(pw)) {
      msgBox.textContent = L("WEB_AND_PASSWORDS_MUST_BE_8_20");
      return;
    }
    if (pw.toLowerCase() === lower) {
      msgBox.textContent = L("WEB_AND_PASSWORD_SHOULDN_T_MATCH_USERNAME");
      return;
    }
    if (!document.querySelector('input[name="q17gen"]:checked')) {
      msgBox.textContent = L("WEB_AND_GENDER_IS_REQUIRED_2");
      return;
    }
    const mailAddr = addr || (emails[0] && emails[0].addr);
    const key = rbxNewKey();
    socialSignup(key, mailAddr, lower);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = lower;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 9. ROBLOX 2014 LOG-IN AND SIGN-UP PAGE
// =================================================================================================
const RBX14_CSS =
  "<style>\n    @font-face{font-family:'SSP14';font-weight:400;src:url(social/roblox/ssp400.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:600;src:url(social/roblox/ssp600.woff) format('woff')}\n    @font-face{font-family:'SSP14';font-weight:700;src:url(social/roblox/ssp700.woff) format('woff')}\n    .rb14{background:#2f5fa8 url(social/roblox/2014-bg.jpg) center top/cover no-repeat;color:#fff;font-family:'SSP14','Source Sans Pro',Arial,sans-serif;min-height:100%;padding:18px 0 0}\n    .rb14 .q14lg{display:block;width:150px;margin:0 auto}\n    .rb14 .q14t1{font-size:30px;font-weight:700;letter-spacing:-1px;text-align:center;margin:4px 0 0;line-height:1.1}\n    .rb14 .q14t2{font-size:21px;font-weight:700;text-align:center;margin:2px 0 14px}\n    .rb14 .q14im{display:block;width:84%;max-width:300px;margin:0 auto}\n    .rb14 .q14sl{font-size:20px;font-weight:700;letter-spacing:-1px;text-align:center;margin:6px 0 14px}\n    .rb14 .q14bx{background:rgba(3,56,108,.5);margin:0 auto;width:86%;max-width:300px;padding:16px 20px 18px;box-sizing:border-box}\n    .rb14 .q14tb{margin:0 0 6px}\n    .rb14 .q14tab{font-size:16px;font-weight:400;color:#9cf;cursor:pointer}\n    .rb14 .q14tab.q14on{color:#fff;font-size:18px;font-weight:700}\n    .rb14 .q14row{margin:0 0 6px}\n    .rb14 .q14lb{display:flex;justify-content:space-between;font-size:13.5px;margin:0 0 3px}\n    .rb14 .q14lb em{font-style:normal;font-size:12px;color:#ffb3b3}\n    .rb14 .q14lb em.q14ok{color:#daff7f}\n    .rb14 select{height:22px;font:13px Arial,sans-serif;color:#000;background:#fff;border:1px solid #a7a7a7;margin-right:4px}\n    .rb14 .q14in{width:100%;height:25px;border:1px solid #a7a7a7;padding:0 3px;font:13px Arial,sans-serif;color:#000;background:#fff;box-sizing:border-box}\n    .rb14 .q14ds{font-size:11.5px;line-height:1.55;margin-top:2px}\n    .rb14 .q14gd{font-size:13.5px;display:flex;gap:14px;align-items:center}\n    .rb14 .q14gd input{margin:0 3px 0 0;vertical-align:-2px}\n    .rb14 .q14btn{display:block;width:100%;height:48px;margin:10px 0 0;padding:0;border:1px solid #007001;background:#007001 url(social/roblox/2014-green.png) left 0 repeat-x;color:#fff;font:400 22px 'SSP14','Source Sans Pro',Arial,sans-serif;cursor:pointer}\n    .rb14 .q14btn:active{background-position:left -48px}\n    .rb14 .q14ft{background:#123f83;margin-top:22px;padding:14px 14px 16px;text-align:center}\n    .rb14 .q14ft p{font-size:12.5px;color:#899fc1;margin:0 0 8px}\n    .rb14 .q14ft p a{color:#fff;text-decoration:none}\n    .rb14 .q14ft .q14lgl{border-top:1px solid #335d99;padding-top:8px;font-size:10px;line-height:17px;color:#899fc1;text-align:left}\n    .rb14 .q14ft .q14lgl a{color:#fff;text-decoration:none}\n    .rb14 .q14lf{text-align:center;font-size:13px;margin-top:14px;line-height:1.6}\n    .rb14 .q14lf a{color:#fff;cursor:pointer}\n  </style>";
function rbxSignup2014(addr, mode = "signup") {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  state.birthYear;
  const field = (label, text) => `<div class="q14lb"><span>${text}</span><em id="${label}"></em></div>`;
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const birthdayRow = `<div class="q14row">${field("k14b", FL_I18N.L("KID_EVENTS_BIRTHDAY"))}<select id="k14m"><option value="0">${FL_I18N.L("WEB_AND_MONTH")}</option>${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, index) => `<option value="${index + 1}">${label}</option>`).join("")}</select><select id="k14d"><option value="0">${FL_I18N.L("WEB_AND_DAY")}</option>${Array.from(
    {
      length: 31,
    },
    (label, index) => `<option>${index + 1}</option>`,
  ).join("")}</select><select id="k14y"><option value="0">${FL_I18N.L("WEB_AND_YEAR")}</option>${Array.from(
    {
      length: 100,
    },
    (label, index) => year - 1 - index,
  )
    .map((label) => `<option>${label}</option>`)
    .join(
      "",
    )}</select>
        <div class="q14ds">${FL_I18N.L("WEB_AND_ENTER_YOUR_BIRTHDAY_FOR_A")}<br>${FL_I18N.L("WEB_AND_IT_WILL_NOT_BE_GIVEN")}</div></div>
      <div class="q14row">${field("k14g", FL_I18N.L("WAR_AND_GENDER_2"))}<div class="q14gd"><label><input type="radio" name="k14gen" value="m">${FL_I18N.L("WAR_AND_MALE")}</label><label><input type="radio" name="k14gen" value="f">${FL_I18N.L("WAR_AND_FEMALE")}</label></div></div>
      <div class="q14row">${field("k14u", FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME"))}<input class="q14in" id="k14n" maxlength="20" autocomplete="off" spellcheck="false"><div class="q14ds">${FL_I18N.L("WEB_AND_3_20_ALPHANUMERIC_CHARACTERS_NO")}</div></div>
      <div class="q14row">${field("k14p", FL_I18N.L("BANKING_AND_PASSWORD_2"))}<input class="q14in" id="k14a" type="password" maxlength="20" autocomplete="off"><div class="q14ds">${FL_I18N.L("WEB_AND_6_20_CHARACTERS_MINIMUM_OF")} &amp; 2 numbers</div></div>
      <div class="q14row">${field("k14c", L("WEB_AND_CONFIRM_PASSWORD"))}<input class="q14in" id="k14cf" type="password" maxlength="20" autocomplete="off"></div>
      <button class="q14btn" id="k14go">${FL_I18N.L("WEB_AND_SIGN_UP")}</button>`;
  const genderRow = `<div class="q14row">${field("k14le", "")}<input class="q14in" id="k14lu" placeholder="Username" autocomplete="off" spellcheck="false"></div>
      <div class="q14row"><input class="q14in" id="k14lp" type="password" placeholder="Password" autocomplete="off"></div>
      <button class="q14btn" id="k14li">${FL_I18N.L("SOCIAL_ACCOUNTS_LOGIN")}</button>
      <div class="q14lf"><a id="k14fg">${FL_I18N.L("WEB_AND_FORGOT_YOUR_USERNAME_PASSWORD")}</a><br>${FL_I18N.L("WEB_AND_DON_T_HAVE_AN_ACCOUNT")} <a id="k14ts">${FL_I18N.L("WORK_EVENTS_SIGN_UP")}</a></div>`;
  sList.innerHTML = `${RBX14_CSS}<div class="rb14"><img class="q14lg" src="social/roblox/2014-logo.png" alt="ROBLOX">
      <div class="q14t1">${FL_I18N.L("WEB_AND_JOIN_MILLIONS_OF_BUILDERS")}</div><div class="q14t2">${FL_I18N.L("WEB_AND_AND_EXPLORE_THEIR_CREATIONS")}</div>
      <img class="q14im" src="social/roblox/2014-shot.jpg" alt=""><div class="q14sl">${FL_I18N.L("WEB_AND_WHAT_WILL_YOU_BUILD")}</div>
      <div class="q14bx"><div class="q14tb"><span class="q14tab${mode === "signup" ? " q14on" : ""}" id="k14t1">${FL_I18N.L("WORK_EVENTS_SIGN_UP")}</span> <span class="q14tab">|</span> <span class="q14tab${mode === "login" ? " q14on" : ""}" id="k14t2">${FL_I18N.L("SOCIAL_ACCOUNTS_LOGIN")}</span></div>
        ${mode === "signup" ? birthdayRow : genderRow}</div>
      <div class="q14ft"><p><a>${FL_I18N.L("AVATAR_AND_JOBS")}</a> &nbsp;|&nbsp; <a>${FL_I18N.L("SOCIAL_ACCOUNTS_BLOG")}</a> &nbsp;|&nbsp; <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a> &nbsp;|&nbsp; <a>${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</a> &nbsp;|&nbsp; <a>${FL_I18N.L("COWORKER_EVENTS_HELP")}</a></p>
        <div class="q14lgl">${FL_I18N.L("WEB_AND_ROBLOX_ONLINE_BUILDING_TOY_CHARACTERS")} <a>${FL_I18N.L("WEB_AND_ROBLOX_CORPORATION")}</a>, &copy;${FL_I18N.L("WEB_AND_2014_PATENTS_PENDING_ROBLOX_IS")} <a>${FL_I18N.L("WEB_AND_TERMS_AND_CONDITIONS")}</a>.</div></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  byId("k14t1").onclick = () => {
    if (mode !== "signup") {
      play("choice");
      rbxSignup2014(addr, "signup");
    }
  };
  byId("k14t2").onclick = () => {
    if (mode !== "login") {
      play("choice");
      rbxSignup2014(addr, "login");
    }
  };
  const setMsg = (id, text, ok) => {
    const el = byId(id);
    el.textContent = text;
    el.className = ok ? "q14ok" : "";
    return !ok;
  };
  if (mode === "login") {
    pwAutofill(byId("k14lp"), [byId("k14lp")], 20);
    byId("k14ts").onclick = () => {
      play("choice");
      rbxSignup2014(addr, "signup");
    };
    byId("k14fg").onclick = () => {
      play("choice");
      setMsg("k14le", L("WEB_AND_CHECK_YOUR_EMAIL_TO_RESET"), true);
    };
    byId("k14li").onclick = () => {
      play("choice");
      const user = String(byId("k14lu").value || "")
        .trim()
        .toLowerCase();
      const pw = byId("k14lp").value;
      if (!user || !pw) {
        setMsg("k14le", L("WEB_AND_PLEASE_ENTER_YOUR_USERNAME_AND"));
        return;
      }
      const found = Object.keys(state.social).find(
        (other) =>
          socBase(other) === "roblox" &&
          !state.social[other].stranger &&
          String(state.social[other].handle || "").toLowerCase() === user,
      );
      if (found && pwOf(found) === pw) {
        if (state.social[found].banned) {
          setMsg("k14le", L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_BANNED"));
        } else {
          openSocialAccount(found);
        }
      } else {
        setMsg("k14le", L("WEB_AND_INCORRECT_USERNAME_OR_PASSWORD"));
      }
    };
    return screen.classList.add("open");
  }
  pwAutofill(byId("k14a"), [byId("k14a"), byId("k14cf")], 20);
  const checkBirthday = () =>
    +byId("k14m").value && +byId("k14d").value && +byId("k14y").value
      ? !setMsg("k14b", "OK", true)
      : setMsg("k14b", L("WEB_AND_BIRTHDAY_IS_REQUIRED"));
  const checkGender = () =>
    document.querySelector('input[name="k14gen"]:checked')
      ? !setMsg("k14g", "OK", true)
      : setMsg("k14g", L("WEB_AND_GENDER_IS_REQUIRED_2"));
  const checkName = () => {
    const name = String(byId("k14n").value || "");
    if (/^[A-Za-z0-9]{3,20}$/.test(name)) {
      if (isBadName(name)) {
        return !setMsg("k14u", L("WEB_AND_USERNAME_NOT_APPROPRIATE")) && false;
      } else if (
        ((candidate) => {
          const owner = npcOwner("roblox", candidate);
          return (
            (!owner || !!owner.sold) &&
            !Object.keys(state.social).some(
              (other) =>
                socBase(other) === "roblox" &&
                String(state.social[other].handle || "").toLowerCase() === candidate,
            )
          );
        })(name.toLowerCase())
      ) {
        return !setMsg("k14u", "OK", true);
      } else {
        return !setMsg("k14u", L("WEB_AND_ALREADY_TAKEN")) && false;
      }
    } else {
      return !setMsg("k14u", L("WEB_AND_INVALID_USERNAME")) && false;
    }
  };
  const checkPw = () => {
    const pw = byId("k14a").value;
    const letters = (pw.match(/[A-Za-z]/g) || []).length;
    const digits = (pw.match(/[0-9]/g) || []).length;
    if (pw.length < 6 || pw.length > 20 || letters < 4 || digits < 2 || /\s/.test(pw)) {
      return !setMsg("k14p", L("WEB_AND_INVALID_PASSWORD")) && false;
    }
    if (pw.toLowerCase() === String(byId("k14n").value || "").toLowerCase()) {
      return !setMsg("k14p", L("WEB_AND_CAN_T_MATCH_USERNAME")) && false;
    }
    const reuse = pwReuse(pw);
    return (
      !setMsg("k14p", reuse ? L("WEB_AND_USED_ON_OTHER_ACCOUNT", { REUSE: reuse, VALUE: reuse > 1 ? "s" : "" }) : "OK", !reuse) ||
      !!reuse
    );
  };
  const checkConfirm = () =>
    byId("k14cf").value && byId("k14cf").value === byId("k14a").value
      ? !setMsg("k14c", "OK", true)
      : setMsg("k14c", L("WEB_AND_PASSWORDS_DON_T_MATCH"));
  ["k14m", "k14d", "k14y"].forEach((id) => (byId(id).onchange = checkBirthday));
  document.querySelectorAll('input[name="k14gen"]').forEach((btn) => (btn.onclick = checkGender));
  byId("k14n").onblur = checkName;
  byId("k14a").onkeyup = checkPw;
  byId("k14cf").onkeyup = checkConfirm;
  byId("k14go").onclick = () => {
    play("choice");
    if (![checkBirthday(), checkGender(), checkName(), checkPw(), checkConfirm()].every(Boolean)) {
      return;
    }
    const email = addr || (emails[0] && emails[0].addr);
    const handle = byId("k14n").value.toLowerCase();
    const pw = byId("k14a").value;
    const key = rbxNewKey();
    socialSignup(key, email, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = handle;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 10. ROBLOX 2013 LOG-IN AND SIGN-UP PAGES
// =================================================================================================
const RBX13_CSS =
  "<style>\n    .rb13{background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;min-height:100%;padding:0 0 14px}\n    .rb13 .q13hd{background:#114081;height:38px;display:flex;align-items:center;padding-left:8px}\n    .rb13 .q13hd i{display:block;width:123px;height:38px;background:url(social/roblox/2013-logo.png) 0 0 no-repeat}\n    .rb13 .q13bx{background:#e1e1e1;border:1px solid #bcbcbc;margin:18px auto 0;width:88%;max-width:300px;padding:0 10px 12px;text-align:center;box-sizing:border-box}\n    .rb13 .q13h{font:700 16px Arial,sans-serif;text-transform:uppercase;padding:8px 0 5px}\n    .rb13 .q13r{display:flex;align-items:center;justify-content:center;gap:4px;margin:0 0 10px}\n    .rb13 .q13r label{font:700 11px Arial,sans-serif;color:#000;min-width:62px;text-align:left}\n    .rb13 .q13r input,.rb13 .q13r select{width:60%;height:20px;border:1px solid #bcbcbc;font:12px Arial,sans-serif;padding:0 3px;box-sizing:border-box;background:#fff;color:#000}\n    .rb13 .q13r select.q13s{width:auto;flex:1}\n    .rb13 a.q13l{display:block;font-size:11px;color:#0055b3;text-decoration:none;margin:-6px 0 0 50px;text-align:left;cursor:pointer}\n    .rb13 .q13si{display:block;box-sizing:content-box;margin:9px auto 0;width:88px;height:18px;padding:6px 0;background:url(social/roblox/2013-silver.png) 0 0 repeat-x;border:1px solid #bcbcbc;font:700 16px Arial,sans-serif;color:#000;cursor:pointer;line-height:18px}\n    .rb13 .q13si:active{background-position:0 -30px}\n    .rb13 .q13sep{border-top:1px solid #bdbdbd;margin-top:10px;padding-top:6px}\n    .rb13 .q13fb{display:block;width:170px;height:25px;margin:5px auto;background:url(social/roblox/2013-fb.png) 0 0 no-repeat;cursor:pointer}\n    .rb13 .q13fb:active{background-position:0 -25px}\n    .rb13 .q13nm{display:flex;align-items:center;justify-content:center;gap:5px;font-size:12px;margin-top:8px}\n    .rb13 .q13su{display:block;width:102px;height:34px;background:url(social/roblox/2013-signup.png) 0 0 no-repeat;cursor:pointer;border:0}\n    .rb13 .q13su:active{background-position:0 -34px}\n    .rb13 .q13pn{display:block;width:215px;height:214px;margin:18px auto 0;background:url(social/roblox/2013-playnow.png) 0 0 no-repeat;cursor:pointer;transform:scale(.72);transform-origin:top center;margin-bottom:-60px}\n    .rb13 .q13pn:active{background-position:0 -214px}\n    .rb13 .q13w{font-size:11px;color:#c00;min-height:13px;margin:4px 0 0}\n    .rb13 .q13gd{display:flex;gap:8px;justify-content:center;margin:0 0 10px}\n    .rb13 .q13gd b{font:700 12px Arial,sans-serif;border:1px solid #bcbcbc;background:#fff;padding:4px 14px;cursor:pointer}\n    .rb13 .q13gd b.q13on{background:#114081;color:#fff;border-color:#114081}\n    .rb13 .q13hr{border-top:1px solid #bdbdbd;margin:16px 12px 0}\n    .rb13 .q13ft{font-size:10px;text-align:center;line-height:1.45;margin:8px 12px 0;color:#000}\n    .rb13 .q13ft b a{color:#0055b3;text-decoration:none}\n  </style>";
function rbxFoot13() {
  return `<div class="q13hr"></div><div class="q13ft"><b><a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a></b> &nbsp;|&nbsp; <a style="color:#0055b3">${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</a> &nbsp;|&nbsp; <a style="color:#0055b3">${FL_I18N.L("COWORKER_EVENTS_HELP")}</a><br>
    ${FL_I18N.L("WEB_AND_ROBLOX_ONLINE_BUILDING_TOY_CHARACTERS_2")} &copy;${FL_I18N.L("WEB_AND_2013_PATENTS_PENDING_ROBLOX_IS")}</div>`;
}
function rbxLogin2013(addr) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${RBX13_CSS}<div class="rb13"><div class="q13hd"><i></i></div>
      <div class="q13bx"><div class="q13h">${FL_I18N.L("WEB_AND_MEMBER_LOGIN")}</div>
        <div class="q13r"><label>${FL_I18N.L("WEB_AND_USERNAME")}</label><input id="r13u" maxlength="20" autocomplete="off" spellcheck="false"></div>
        <div class="q13r"><label>${FL_I18N.L("BANKING_AND_PASSWORD")}</label><input id="r13p" type="password" maxlength="20" autocomplete="off"></div>
        <a class="q13l" id="r13f">${FL_I18N.L("WEB_AND_FORGET_YOUR_PASSWORD")}</a>
        <button class="q13si" id="r13in">${FL_I18N.L("WEB_AND_SIGN_IN")}</button><div class="q13w" id="r13w"></div>
        <div class="q13sep"><i class="q13fb" id="r13fb"></i><div class="q13nm"><span>${FL_I18N.L("WEB_AND_NOT_A_MEMBER")}</span><button class="q13su" id="r13su" aria-label="Sign Up"></button></div></div></div>
      <i class="q13pn" id="r13pn"></i>${rbxFoot13()}</div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("r13w");
  pwAutofill(byId("r13p"), [byId("r13p")], 20);
  byId("r13in").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const user = String(byId("r13u").value || "")
      .trim()
      .toLowerCase();
    const pw = byId("r13p").value;
    if (!user || !pw) {
      msgBox.textContent = L("WEB_AND_PLEASE_ENTER_YOUR_USERNAME_AND");
      return;
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "roblox" &&
        !state.social[other].stranger &&
        String(state.social[other].handle || "").toLowerCase() === user,
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        msgBox.textContent = L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_BANNED");
      } else {
        openSocialAccount(found);
      }
    } else {
      msgBox.textContent = L("WEB_AND_INVALID_USERNAME_OR_PASSWORD");
    }
  };
  byId("r13f").onclick = () => {
    play("choice");
    msgBox.textContent = L("WEB_AND_A_PASSWORD_RESET_LINK_WAS");
  };
  byId("r13su").onclick = byId("r13pn").onclick = () => {
    play("choice");
    rbxSignup2013(addr);
  };
  byId("r13fb").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "facebook" && !state.social[other].stranger && !state.social[other].banned,
    );
    if (!found) {
      msgBox.textContent = L("WEB_AND_YOU_NEED_A_FACEBOOK_ACCOUNT_2");
      return;
    }
    const oldAccount = state.social[found];
    const pname = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
    const mailAddr = oldAccount.email || addr || (emails[0] && emails[0].addr);
    let handle =
      handleOf(found)
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 20) || pname;
    if (
      handle.length < 3 ||
      !((candidate) => {
        const owner = npcOwner("roblox", candidate);
        return (
          (!owner || !!owner.sold) &&
          !Object.keys(state.social).some(
            (other) =>
              socBase(other) === "roblox" &&
              String(state.social[other].handle || "").toLowerCase() === candidate,
          )
        );
      })(handle)
    ) {
      handle = `${handle.slice(0, 15)}${rint(10, 9999)}`;
    }
    const key = rbxNewKey();
    socialSignup(key, mailAddr, handle);
    const account = state.social[key];
    if (account) {
      account.pw = pwOf(found);
      account.pwY = socYear();
      account.handle = handle;
      account.viaFacebook = true;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
function rbxSignup2013(addr) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  const birthYear = state.birthYear;
  const handle = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => rbxLogin2013(addr);
  sList.innerHTML = `${RBX13_CSS}<div class="rb13"><div class="q13hd"><i></i></div>
      <div class="q13bx"><div class="q13h">${FL_I18N.L("WEB_AND_SIGN_UP_AND_PLAY")}</div>
        <div class="q13r"><label>${FL_I18N.L("WEB_AND_BIRTHDAY")}</label><select class="q13s" id="r13m">${[FL_I18N.L("SOCIAL_ACCOUNTS_JANUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_FEBRUARY"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_APRIL"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("SOCIAL_ACCOUNTS_JUNE"), FL_I18N.L("SOCIAL_ACCOUNTS_JULY"), FL_I18N.L("SOCIAL_ACCOUNTS_AUGUST"), FL_I18N.L("SOCIAL_ACCOUNTS_SEPTEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_OCTOBER"), FL_I18N.L("SOCIAL_ACCOUNTS_NOVEMBER"), FL_I18N.L("SOCIAL_ACCOUNTS_DECEMBER")].map((label, value) => `<option value="${value}">${label}</option>`).join("")}</select><select class="q13s" id="r13d">${Array.from(
    {
      length: 31,
    },
    (label, index) => `<option>${index + 1}</option>`,
  ).join("")}</select><select class="q13s" id="r13y">${Array.from(
    {
      length: 100,
    },
    (label, index) => year - index,
  )
    .map((value) => `<option${value === birthYear ? " selected" : ""}>${value}</option>`)
    .join(
      "",
    )}</select></div>
        <div class="q13gd"><b id="r13gm" class="${PG() === "m" ? "q13on" : ""}">${FL_I18N.L("RELATIONSHIPS_AND_BOY")}</b><b id="r13gf" class="${PG() === "f" ? "q13on" : ""}">${FL_I18N.L("RELATIONSHIPS_AND_GIRL")}</b></div>
        <div class="q13r"><label>${FL_I18N.L("WEB_AND_USERNAME")}</label><input id="r13n" maxlength="20" autocomplete="off" spellcheck="false" value="${escAttr(handle.slice(0, 20))}"></div>
        <div class="q13r"><label>${FL_I18N.L("BANKING_AND_PASSWORD")}</label><input id="r13a" type="password" maxlength="20" autocomplete="off"></div>
        <div class="q13r"><label>${FL_I18N.L("WEB_AND_CONFIRM")}</label><input id="r13c" type="password" maxlength="20" autocomplete="off"></div>
        <div class="q13r"><label>E-mail:</label><select id="r13e">${emails.map((mailAddr) => `<option${mailAddr.addr === addr ? " selected" : ""}>${escAttr(mailAddr.addr)}</option>`).join("")}</select></div>
        <div class="q13w" id="r13sw"></div>
        <i class="q13su" id="r13go" style="margin:6px auto 0"></i></div>${rbxFoot13()}</div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("r13sw");
  [
    ["r13gm", "r13gf"],
    ["r13gf", "r13gm"],
  ].forEach(([id, text]) => {
    byId(id).onclick = () => {
      play("choice");
      byId(id).classList.add("q13on");
      byId(text).classList.remove("q13on");
    };
  });
  pwAutofill(byId("r13a"), [byId("r13a"), byId("r13c")], 20);
  byId("r13a").oninput = () => {
    const pw = byId("r13a").value;
    const reuseMsg = pw && pwReuse(pw);
    msgBox.textContent = reuseMsg
      ? L("WEB_AND_YOU_ALREADY_USE_THIS_PASSWORD", { REUSE_MSG: reuseMsg, VALUE: reuseMsg > 1 ? "s" : "" })
      : "";
  };
  byId("r13go").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const name = String(byId("r13n").value || "")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20);
    const pw = byId("r13a").value;
    const confirm = byId("r13c").value;
    const email = byId("r13e").value;
    if (name.length < 3) {
      msgBox.textContent = L("WEB_AND_USERNAME_MUST_BE_3_20");
      return;
    }
    if (isBadName(byId("r13n").value) || isBadName(name)) {
      msgBox.textContent = L("WEB_AND_THAT_USERNAME_IS_NOT_APPROPRIATE");
      return;
    }
    const found = npcOwner("roblox", name);
    if (
      (found && !found.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "roblox" && String(state.social[other].handle || "").toLowerCase() === name,
      )
    ) {
      msgBox.textContent = L("WEB_AND_THIS_USERNAME_IS_ALREADY_IN");
      return;
    }
    if (pw.length < 4 || /\s/.test(pw)) {
      msgBox.textContent = L("WEB_AND_PASSWORD_MUST_BE_AT_LEAST_2");
      return;
    }
    if (pw !== confirm) {
      msgBox.textContent = L("WEB_AND_PASSWORDS_DO_NOT_MATCH_2");
      return;
    }
    if (!email) {
      msgBox.textContent = L("WEB_AND_YOU_NEED_AN_E_MAIL_3");
      return;
    }
    const key = rbxNewKey();
    socialSignup(key, email, name);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = name;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 11. ROBLOX 2006 HOME AND SIGN-UP PAGES
// =================================================================================================
const RBX06H_CSS =
  "<style>\n    .rh06{background:#fff;color:#000;font:12px Verdana,Arial,Helvetica,sans-serif;min-height:100%;padding:0 6px 12px}\n    .rh06 *{font-family:Verdana,Arial,Helvetica,sans-serif}\n    .rh06 .r6hd{border:1px solid #000;border-bottom:0;background:#4682b4;padding:8px;display:flex;justify-content:space-between;align-items:flex-end}\n    .rh06 .r6hd a{font-size:12px;font-weight:700;color:#fff;text-decoration:none;cursor:pointer}\n    .rh06 .r6mn{border:1px solid #000;background:#b0c4de;text-align:center;padding:0 4px;line-height:2em}\n    .rh06 .r6mn a{color:#fff;font-size:15px;text-decoration:none;cursor:pointer}\n    .rh06 .r6mn span{color:#fff;font-size:15px}\n    .rh06 .r6t{font-size:18px;margin:14px 0 10px;text-align:center}\n    .rh06 p{font-size:12px;text-align:center;margin:0 0 12px;line-height:1.3}\n    .rh06 a.r6lk{color:#00e;text-decoration:underline;cursor:pointer}\n    .rh06 .r6lg{border:1px solid #4682b4;padding:8px 6px;margin:6px 8px 14px}\n    .rh06 .r6lg table{width:100%;border-collapse:separate;border-spacing:4px}\n    .rh06 .r6lg td{font-size:12px;vertical-align:middle}\n    .rh06 .r6lg input[type=text],.rh06 .r6lg input[type=password]{width:100%;height:20px;border:1px solid #7f9db9;font:12px Verdana,sans-serif;padding:1px 3px;box-sizing:border-box;background:#fff;color:#000}\n    .rh06 .r6bt{text-align:center;margin:12px 0 10px}\n    .rh06 .r6bt button{font:12px Verdana,sans-serif;color:#000;background:#ece9d8;border:1px solid #707070;border-radius:3px;padding:3px 8px;margin:0 2px;cursor:pointer}\n    .rh06 .r6w{color:#c00;font-size:11px;text-align:center;min-height:13px}\n    .rh06 .r6rs{text-align:center}\n    .rh06 .r6bx{background:#b0c4de;padding:8px;margin:0 0 12px}\n    .rh06 .r6bx .r6t{margin:4px 0 10px}\n    .rh06 .r6pp{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 4px;text-align:center;margin-bottom:12px}\n    .rh06 .r6pp a{color:#00e;text-decoration:none;font-size:12px;cursor:pointer}\n    .rh06 .r6ra{text-align:right}\n    .rh06 .r6cp{text-align:center;margin:0 0 14px}\n    .rh06 .r6cp img{width:88%;max-width:300px;height:auto;border:0}\n    .rh06 .r6rv{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;justify-items:center;margin-bottom:10px}\n    .rh06 .r6rv img{width:120px;height:70px;border:0}\n    .rh06 hr{margin:12px 0 6px}\n    .rh06 .r6lgl{font-size:9px;text-align:center;line-height:1.5}\n    .rh06 .r6lgl a{font-size:9px;color:#00e;text-decoration:underline;cursor:pointer}\n  </style>";
function rbxHome2006(key) {
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  sList.innerHTML = `${RBX06H_CSS}<div class="rh06"><div class="r6hd"><a>${FL_I18N.L("WEB_AND_ROBLOX_COM_ALPHA_TEST")}</a><a id="r6hs">${FL_I18N.L("WEB_AND_SIGN_UP")}</a></div>
      <div class="r6mn"><a>${FL_I18N.L("SPEND_EVENTS_HOME")}</a><span>&nbsp;|&nbsp;</span><a>${FL_I18N.L("WEB_AND_BROWSE")}</a><span>&nbsp;|&nbsp;</span><a>${FL_I18N.L("WEB_AND_MULTIPLAYER")}</a><span>&nbsp;|&nbsp;</span><a>${FL_I18N.L("WEB_AND_FORUM")}</a><span>&nbsp;|&nbsp;</span><a>${FL_I18N.L("WEB_AND_INFO")}</a></div>
      <div class="r6t">${FL_I18N.L("EMAIL_POOL_WELCOME_TO_ROBLOX")}</div>
      <p>${FL_I18N.L("WEB_AND_TO_GET_STARTED_SIMPLY_CHOOSE")}</p>
      <p>${FL_I18N.L("WEB_AND_CONSULT_THE")} <a class="r6lk">${FL_I18N.L("WEB_AND_DEVELOPER_SECTION")}</a> ${FL_I18N.L("WEB_AND_IN_THE_COMING_DAYS_TO")}</p>
      <p>${FL_I18N.L("WEB_AND_PLEASE_ENTER_FEEDBACK_AND_BUGS")} <a class="r6lk">forums</a>${FL_I18N.L("WEB_AND_THANK_YOU_FROM_THE_ROBLOX")}</p>
      <div class="r6lg"><table><tr><td>${FL_I18N.L("WEB_AND_USERNAME_OR_E_MAIL")}</td><td><input type="text" id="r6u" autocomplete="off" spellcheck="false"></td></tr>
        <tr><td>${FL_I18N.L("BANKING_AND_PASSWORD")}</td><td><input type="password" id="r6p" autocomplete="off"></td></tr></table>
        <div class="r6bt"><button id="r6in">${FL_I18N.L("WEB_AND_LOG_IN")}</button> <button id="r6su">${FL_I18N.L("WEB_AND_SIGN_UP_2")}</button></div><div class="r6w" id="r6w"></div>
        <div class="r6rs"><a class="r6lk" id="r6rs">${FL_I18N.L("WEB_AND_RESET_PASSWORD")}</a></div></div>
      <div class="r6bx"><div class="r6t">${FL_I18N.L("WEB_AND_NEWEST")}&nbsp;${FL_I18N.L("WEB_AND_PEOPLE")}</div><div class="r6pp">${["robbie", "robish", "calebmei", "lurcher", "lassabe", "mitiguy", "pcgt", "samsmart25", "MattDusek"].map((label) => `<a>${label}</a>`).join("")}</div><div class="r6ra"><a class="r6lk">${FL_I18N.L("WEB_AND_BROWSE_ALL_PEOPLE")}</a></div></div>
      <div class="r6t">${FL_I18N.L("WEB_AND_COOL_PLACE")}</div><div class="r6cp"><img src="social/roblox/2006-place.jpg" alt="Flayra's Place" title="Flayra's Place"></div>
      <div class="r6bx"><div class="r6t">${FL_I18N.L("WEB_AND_RECENTLY_VISITED_PLACES")}</div><div class="r6rv">${[L("WEB_AND_ROBBIE_S_PLACE"), L("WEB_AND_LURCHER_S_PLACE"), L("WEB_AND_PCGT_S_PLACE"), L("WEB_AND_ROBISH_S_PLACE")].map((label) => `<img src="social/roblox/2006-place.jpg" alt="${label}" title="${label}">`).join("")}</div><div class="r6ra"><a class="r6lk">${FL_I18N.L("WEB_AND_BROWSE_ALL_PLACES")}</a></div></div>
      <hr><div class="r6lgl">${FL_I18N.L("WEB_AND_ROBLOX_ONLINE_BUILDING_TOY_CHARACTERS_3")} <a>${FL_I18N.L("WEB_AND_ROBLOX_CORPORATION")}</a>${FL_I18N.L("WEB_AND_2006_PATENTS_PENDING")}<br>
        <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a>&nbsp;| <a>${FL_I18N.L("WEB_AND_CONTACT_US")}</a>&nbsp;| <a>${FL_I18N.L("WEB_AND_ABOUT_US")}</a><br>${FL_I18N.L("WEB_AND_USE_OF_THIS_SITE_SIGNIFIES")} <a>${FL_I18N.L("WEB_AND_TERMS_AND_CONDITIONS")}</a></div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("r6w");
  pwAutofill(byId("r6p"), [byId("r6p")], 10);
  byId("r6in").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const user = String(byId("r6u").value || "")
      .trim()
      .toLowerCase();
    const pw = byId("r6p").value;
    if (!user || !pw) {
      msgBox.textContent = L("WEB_AND_PLEASE_ENTER_YOUR_USERNAME_AND");
      return;
    }
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "roblox" &&
        !state.social[other].stranger &&
        (String(state.social[other].handle || "").toLowerCase() === user ||
          String(state.social[other].email || "").toLowerCase() === user),
    );
    if (found && pwOf(found) === pw) {
      if (state.social[found].banned) {
        msgBox.textContent = L("WEB_AND_THIS_ACCOUNT_HAS_BEEN_BANNED");
      } else {
        openSocialAccount(found);
      }
    } else {
      msgBox.textContent = L("WEB_AND_YOUR_LOGIN_ATTEMPT_WAS_NOT");
    }
  };
  byId("r6su").onclick = byId("r6hs").onclick = () => {
    play("choice");
    rbxSignup2006(key);
  };
  byId("r6rs").onclick = () => {
    play("choice");
    const email = String(byId("r6u").value || "").trim();
    msgBox.textContent = email
      ? L("WEB_AND_AN_EMAIL_WITH_INSTRUCTIONS_HAS", { EMAIL: email })
      : L("WEB_AND_ENTER_YOUR_USERNAME_OR_E");
  };
  screen.classList.add("open");
}
function rbxSignup2006(addr, mode) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => rbxHome2006(addr);
  const handle = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
  sList.innerHTML = `${RBX06_CSS}<div class="rb06"><img class="bn" src="social/roblox/signup2006-banner.png" alt="ROBLOX"><div class="pg">
      <h3>${FL_I18N.L("WEB_AND_DOWNLOAD_AND_PLAY_STEP_1")}</h3>
      <h4>${FL_I18N.L("WEB_AND_CHOOSE_A_NAME_FOR_YOU")}</h4>
      <div class="f">${FL_I18N.L("WEB_AND_CHARACTER_NAME")} <input id="r6n" maxlength="20" autocomplete="off" spellcheck="false" value="${escAttr(handle.slice(0, 20))}"></div>
      <div class="hint">${FL_I18N.L("WEB_AND_USE_2_20_CHARACTERS_A")}</div><div class="warn" id="r6nw"></div>
      <h4>${FL_I18N.L("WEB_AND_CHOOSE_YOUR_ROBLOX_PASSWORD")}</h4>
      <div class="f">${FL_I18N.L("BANKING_AND_PASSWORD")} <input id="r6p" type="password" maxlength="10" autocomplete="off"></div>
      <div class="f">${FL_I18N.L("WEB_AND_CONFIRM_PASSWORD_3")} <input id="r6c" type="password" maxlength="10" autocomplete="off"></div>
      <div class="hint">${FL_I18N.L("WEB_AND_4_10_CHARACTERS_NO_SPACES")}</div><div class="warn" id="r6pw"></div>
      <h4>${FL_I18N.L("WEB_AND_E_MAIL_ADDRESS_2")}</h4>
      <div class="f"><select id="r6e">${emails.map((mailAddr) => `<option${mailAddr.addr === addr ? " selected" : ""}>${escAttr(mailAddr.addr)}</option>`).join("")}</select></div>
      <div class="hint">${FL_I18N.L("WEB_AND_THIS_WILL_ALLOW_YOU_TO")}</div>
      <button class="reg" id="r6go">${FL_I18N.L("SOCIAL_ACCOUNTS_REGISTER")}</button></div>
      <div class="side"><b>${FL_I18N.L("WEB_AND_ALREADY_REGISTERD")}</b>${FL_I18N.L("WEB_AND_IF_YOU_HAVE_ALREADY_REGISTERED")} <a>download</a>.<br><br>
        ${FL_I18N.L("WEB_AND_ROBLOX_WILL_NOT_SHARE_YOUR")} <a>${FL_I18N.L("WEB_AND_PRIVACY_POLICY")}</a> ${FL_I18N.L("WEB_AND_FOR_DETAILS")}</div>
      <div class="ft">${FL_I18N.L("WEB_AND_ROBLOX_ONLINE_BUILDING_TOY_CHARACTERS_4")}</div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const nameMsg = byId("r6nw");
  const pwMsg = byId("r6pw");
  byId("r6p").oninput = () => {
    const pw = byId("r6p").value;
    const reuseMsg = pw && pwReuse(pw);
    pwMsg.textContent = reuseMsg
      ? L("WEB_AND_YOU_ALREADY_USE_THIS_PASSWORD", { REUSE_MSG: reuseMsg, VALUE: reuseMsg > 1 ? "s" : "" })
      : "";
  };
  pwAutofill(byId("r6p"), [byId("r6p"), byId("r6c")], 10);
  byId("r6go").onclick = () => {
    play("choice");
    const chosenName = String(byId("r6n").value || "")
      .toLowerCase()
      .replace(/[^a-z0-9._ ]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 20);
    const pw = byId("r6p").value;
    const confirm = byId("r6c").value;
    const email = byId("r6e").value;
    if (isBadName(byId("r6n").value) || isBadName(chosenName)) {
      byId("r6nw").textContent = L("WEB_AND_THAT_NAME_IS_NOT_ALLOWED");
      return;
    }
    nameMsg.textContent = "";
    pwMsg.textContent = "";
    if (chosenName.length < 2) {
      nameMsg.textContent = L("WEB_AND_CHARACTER_NAME_MUST_BE_AT");
      return;
    }
    const found = npcOwner("roblox", chosenName);
    if (
      (found && !found.sold) ||
      Object.keys(state.social).some(
        (other) =>
          socBase(other) === "roblox" &&
          String(state.social[other].handle || "").toLowerCase() === chosenName,
      )
    ) {
      nameMsg.textContent = L("WEB_AND_THAT_NAME_IS_ALREADY_TAKEN");
      return;
    }
    if (pw.length < 4 || /\s/.test(pw)) {
      pwMsg.textContent = L("WEB_AND_PASSWORD_MUST_BE_4_10");
      return;
    }
    if (pw !== confirm) {
      pwMsg.textContent = L("WEB_AND_PASSWORDS_DO_NOT_MATCH_2");
      return;
    }
    const key = rbxNewKey();
    socialSignup(key, email, chosenName);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = chosenName;
    }
    openSocialAccount(key);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 12. ROBLOX 2010 SIGN-UP PAGE
// =================================================================================================
const RBX10_CSS =
  "<style>\n    .rb10{background:linear-gradient(#1e74d6 0,#3a8ee0 30%,#7fa9c9 60%,#2a3f6a 100%);min-height:100%;padding:0 0 14px;font-family:Arial,Helvetica,sans-serif}\n    .rb10 .bn{display:block;width:100%;height:auto}\n    .rb10 .pn{background:#fff;margin:0 8px;padding:8px;border:1px solid #c9c9c9}\n    .rb10 .in{background:linear-gradient(#f2f2f2,#fff 55%);border:1px solid #cfcfcf;padding:10px 10px 12px;display:flex;gap:10px;align-items:center}\n    .rb10 .rg{flex:1.15;text-align:center}\n    .rb10 .rg h3{font-size:16px;font-weight:700;color:#111;margin:0 0 8px}\n    .rb10 .rg label{display:block;font-size:11.5px;font-weight:700;color:#111;margin:6px 0 2px}\n    .rb10 .rg input,.rb10 .rg select{width:92%;height:22px;border:1px solid #888;font:12px Arial,sans-serif;padding:0 3px;background:#fff;color:#000;box-sizing:border-box}\n    .rb10 .bt{display:block;width:76%;margin:10px auto 0;padding:5px 0;background:#3d5a78;border:1px solid #2a3f55;color:#fff;font:700 14px Tahoma,Verdana,sans-serif;cursor:pointer}\n    .rb10 .bt:active{background:#2e475f}\n    .rb10 .fb{display:block;width:96%;margin:12px auto 0;cursor:pointer}\n    .rb10 .warn{font-size:10.5px;color:#c00;min-height:12px;margin-top:4px}\n    .rb10 .pl{flex:1;display:grid;place-items:center}\n    .rb10 .pl div{width:104px;height:104px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#4be04b,#0d9a12 70%,#0a7a0e);border:5px solid #0b6e0f;\n      box-shadow:0 0 0 2px #7fdc7f inset,0 3px 6px rgba(0,0,0,.35);display:grid;place-items:center;text-align:center;color:#fff;font:900 25px/0.95 Arial Black,Arial,sans-serif;text-shadow:0 2px 2px rgba(0,0,0,.4)}\n    .rb10 .ft{color:#fff;font-size:9.5px;text-align:center;line-height:1.45;margin:10px 12px 0;text-shadow:0 1px 1px rgba(0,0,0,.4)}\n    .rb10 .ft b{font-size:11px}\n  </style>";
function rbxSignup2010(addr, mode) {
  const emails = (state.emails || []).filter((email) => !email.hacked);
  const year = socYear();
  sTitle.textContent = FL_I18N.L("WEB_AND_ROBLOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const handle = cleanHandle(document.getElementById("pname").textContent.replace(/\s+/g, "")) || "user";
  sList.innerHTML = `${RBX10_CSS}<div class="rb10"><img class="bn" src="social/roblox/signup2010-banner.png" alt="ROBLOX"><div class="pn"><div class="in">
      <div class="rg"><h3>${FL_I18N.L("SOCIAL_ACCOUNTS_REGISTER")}</h3>
        <label>${FL_I18N.L("WEB_AND_USERNAME")}</label><input id="r10n" maxlength="20" autocomplete="off" spellcheck="false" value="${escAttr(handle.slice(0, 20))}">
        <label>${FL_I18N.L("BANKING_AND_PASSWORD")}</label><input id="r10p" type="password" maxlength="20" autocomplete="off">
        <label>E-mail:</label><select id="r10e">${emails.map((mailAddr) => `<option${mailAddr.addr === addr ? " selected" : ""}>${escAttr(mailAddr.addr)}</option>`).join("")}</select>
        <div class="warn" id="r10w"></div>
        <button class="bt" id="r10go">${FL_I18N.L("SOCIAL_ACCOUNTS_REGISTER")}</button>
        <img class="fb" id="r10fb" src="social/roblox/fb-signin.png" alt="Sign in with Facebook"></div>
      <div class="pl"><div>${FL_I18N.L("KID_EVENTS_PLAY")}<br>${FL_I18N.L("WEB_AND_NOW")}</div></div></div></div>
      <div class="ft"><b>${FL_I18N.L("WEB_AND_PRIVACY_POLICY_PARENTS_HELP")}</b><br>${FL_I18N.L("WEB_AND_ROBLOX_ONLINE_BUILDING_TOY_CHARACTERS_2")} &copy;${FL_I18N.L("WEB_AND_PATENTS_PENDING", { YEAR: year })}<br>
        ${FL_I18N.L("WEB_AND_USE_OF_THIS_SITE_SIGNIFIES_2")}</div></div>`;
  sList.scrollTop = 0;
  const byId = (id) => document.getElementById(id);
  const msgBox = byId("r10w");
  const signupWith = (chosenName, email, pw, viaFb) => {
    const key = rbxNewKey();
    socialSignup(key, email, chosenName);
    const account = state.social[key];
    if (account) {
      account.pw = pw;
      account.pwY = socYear();
      account.handle = chosenName;
      if (viaFb) {
        account.viaFacebook = true;
      }
    }
    openSocialAccount(key);
  };
  const findOwner = (chosenName) => {
    const owner = npcOwner("roblox", chosenName);
    return (
      (!owner || !!owner.sold) &&
      !Object.keys(state.social).some(
        (other) =>
          socBase(other) === "roblox" &&
          String(state.social[other].handle || "").toLowerCase() === chosenName,
      )
    );
  };
  pwAutofill(byId("r10p"), [byId("r10p")], 20);
  byId("r10go").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const chosenName = String(byId("r10n").value || "")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20);
    const pw = byId("r10p").value;
    const email = byId("r10e").value;
    if (chosenName.length < 3) {
      msgBox.textContent = L("WEB_AND_USERNAME_MUST_BE_AT_LEAST");
    } else if (isBadName(byId("r10n").value) || isBadName(chosenName)) {
      msgBox.textContent = L("WEB_AND_THAT_USERNAME_IS_NOT_ALLOWED");
    } else if (findOwner(chosenName)) {
      if (pw.length < 4) {
        msgBox.textContent = L("WEB_AND_PASSWORD_MUST_BE_AT_LEAST_3");
      } else {
        signupWith(chosenName, email, pw);
      }
    } else {
      msgBox.textContent = L("WEB_AND_THAT_USERNAME_IS_ALREADY_TAKEN");
    }
  };
  byId("r10fb").onclick = () => {
    play("choice");
    msgBox.textContent = "";
    const found = Object.keys(state.social).find(
      (other) =>
        socBase(other) === "facebook" && !state.social[other].stranger && !state.social[other].banned,
    );
    if (!found) {
      msgBox.textContent = L("WEB_AND_YOU_NEED_A_FACEBOOK_ACCOUNT");
      return;
    }
    const email = state.social[found].email || addr || (emails[0] && emails[0].addr);
    let chosenName =
      handleOf(found)
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 20) || handle;
    if (chosenName.length < 3 || !findOwner(chosenName)) {
      chosenName = `${chosenName.slice(0, 15)}${rint(10, 9999)}`;
    }
    signupWith(chosenName, email, pwOf(found), true);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 13. HANDLE CARD (PICKING A USERNAME)
// =================================================================================================
function handleCard(key, message, prefill, callback) {
  const base = socBase(key);
  const minLen = SOC_MINLEN[base] || 1;
  setTimeout(() => {
    ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_SOCIAL")}</div>
        <h4><img src="${socIcon(base)}" alt=""><span>${FL_I18N.L("SOCIAL_ACCOUNTS_USERNAME")}</span></h4>
        <div class="lead">${FL_I18N.L("WEB_AND_PICK_A_USERNAME_FOR_YOUR", { MESSAGE: message, MIN_LEN: minLen })}</div>
        <label class="hr-lab">${FL_I18N.L("WEB_AND_USERNAME")}</label><div class="hr-sel txt" style="display:flex;align-items:center"><input id="socName" maxlength="15" autocomplete="off" spellcheck="false"
          style="flex:1;min-width:0;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 4px 0 10px" value="${escAttr(prefill)}">
          <button id="socRand" aria-label="Random username" style="flex:none;width:32px;height:32px;margin-right:6px;border:none;padding:0;cursor:pointer;background:url(newlife/randomize.png) center/contain no-repeat"></button></div>
        <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("WEB_AND_USE_THIS_USERNAME")}</button>`;
    ev.style.overflow = "visible";
    const close = () => {
      evWrap.classList.remove("open");
      ev.style.overflow = "";
    };
    const nameInput = document.getElementById("socName");
    document.getElementById("propX").onclick = close;
    document.getElementById("socRand").onclick = () => {
      play("choice");
      const suggestion = randomHandle(minLen);
      if (suggestion) {
        nameInput.value = suggestion;
      }
      document.getElementById("socRand").animate(
        [
          {
            transform: "rotate(0)",
          },
          {
            transform: "rotate(-90deg) scale(.92)",
          },
          {
            transform: "rotate(0)",
          },
        ],
        {
          duration: 250,
        },
      );
    };
    document.getElementById("socGo").onclick = () => {
      const handle = cleanFor(base, nameInput.value);
      close();
      const retry = () => handleCard(key, message, handle || prefill, callback);
      if (isBadName(nameInput.value) || isBadName(handle)) {
        return notice(L("BANKING_AND_NOT_ALLOWED"), L("WEB_AND_DOESN_T_ALLOW_THAT_USERNAME", { MESSAGE: message }), retry, true);
      }
      if (handle.length < minLen) {
        return notice(
          L("BANKING_AND_TOO_SHORT"),
          L("WEB_AND_USERNAMES_NEED_AT_LEAST_CHARACTER", { MESSAGE: message, MIN_LEN: minLen, VALUE: minLen > 1 ? "s" : "" }),
          retry,
          true,
        );
      }
      const owner = dcTagged(base) ? null : npcOwner(base, handle);
      const taken = Object.keys(state.social).some(
        (other) =>
          socBase(other) === base && String(state.social[other].handle || "").toLowerCase() === handle,
      );
      if ((owner && !owner.sold) || taken) {
        return notice(FL_I18N.L("BANKING_AND_TAKEN"), L("WEB_AND_SOMEONE_ALREADY_HAS_ON", { HANDLE: handle, MESSAGE: message }), retry, true);
      }
      callback(handle);
    };
    evWrap.classList.add("open");
  }, 60);
}
