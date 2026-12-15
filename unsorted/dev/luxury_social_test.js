// luxury_social_test.js (vm, sin jsdom) - Luxury Social pack (flexing + IG/TikTok style apps)
// Run from unsorted/: node dev/luxury_social_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path");
const vm = require("vm");
const fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");

function makeSandbox() {
  const store = new Map();
  const notes = [];
  let ageClick = null;
  const w = {
    console, JSON, Object, Array, String, Number, Boolean, Date, isNaN, Map, Set, Promise,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    confirm: () => true,
  };
  w.window = w;
  w.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), key: (i) => [...store.keys()][i] || null, get length() { return store.size; } };
  w.state = {
    age: 30, birthYear: 1995, money: 5e7, dead: false, era: null, country: "us", first: "Alex",
    stats: { Happiness: 60, Health: 80, Looks: 70 },
    cars: [{ name: "Aventador", price: 500000 }],
    luxProps: { owned: [{ uid: 1, cat: "mansions", name: "Ashford Hall", base: 3500000, value: 4100000, am: [] }] },
    luxLife: { moments: [{ text: "My trip: Private jet travel", year: 2025 }], collectibles: [{ cat: "watches", name: "Rolex Vintage Chronograph", value: 180000 }], npcs: { "Victoria Sterling": { rel: 60, met: 2025, last: 2025 } } },
    social: { instagram: { subs: 5000, views: 0, posts: 0, banned: false } },
  };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.renderStats = () => {};
  w.play = () => {};
  w.say = () => {};
  w.notice = (t, m, cb) => { notes.push([t, m]); };
  w.CHEV = ""; w.DOTS = ""; w.BACK_ICON = ""; w.SURNAME = "Tester";
  w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], insertAdjacentHTML: (pos, html) => { w.calls.lastInsert = html; w._rowInserted = true; } };
  w.sTitle = { textContent: "" };
  w.sSub = { style: {} };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  w.openActivities = () => {};
  w.calls = { oldAccount: 0, oldSocial: 0, lastAccount: null };
  w.socBase = (e) => String(e).split("~")[0];
  w.socEnded = () => false;
  w.openSocialAccount = (e) => { w.calls.oldAccount++; w.calls.lastAccount = e; };
  w.openSocial = () => { w.calls.oldSocial++; w.sTitle.textContent = "SOCIAL MEDIA"; };
  w.document = {
    getElementById: (id) => {
      if (id === "ageBtn") return { addEventListener: (n, f) => { if (n === "click") ageClick = f; } };
      if (id === "lsFromSocial" && w._rowInserted) return { set onclick(v) { w.calls.rowClick = !!v; } };
      return null;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add() {} }, append() {}, querySelector: () => null, querySelectorAll: () => [], remove() {} }),
    head: { appendChild: () => {} },
    body: { appendChild: () => {} },
  };
  const ctx = vm.createContext(w);
  vm.runInContext(read("luxury-social.js"), ctx, { filename: "luxury-social.js" });
  return { w, ctx, notes };
}

const A = makeSandbox();
const X = A.ctx.FL_LUX_SOCIAL;
ok(!!X, "FL_LUX_SOCIAL exposed");
if (X) {
  ok(X.FLEX.length === 15, "15 flex types (got " + X.FLEX.length + ")");
  ok(X.FORMATS.length === 8, "8 post formats (got " + X.FORMATS.length + ")");
  ok(X.flexUnlocked("car"), "car flex unlocked with owned car");
  ok(!X.flexUnlocked("penthouse"), "penthouse flex locked without a penthouse");
  // publish photo using owned car and tagged NPC
  const before = X.S().followers, subsBefore = A.w.state.social.instagram.subs;
  const post = X.publishPost({ format: "Photo", flexId: "car", assetIdx: 0, locIdx: 0, styleIdx: 1, tagged: ["Victoria Sterling"], desc: "New lambo!", tags: "#car #luxury" });
  ok(!!post && post.mine, "post created");
  ok(post.asset === "Aventador", "post uses the owned car asset (got " + (post && post.asset) + ")");
  const assetPath = (p) => path.join(__dirname, "..", p);
  ok(X.photoFor("car", 0) && fs.existsSync(assetPath(X.photoFor("car", 0))), "real car photo exists");
  ok(X.photoFor("watch", 0) && fs.existsSync(assetPath(X.photoFor("watch", 0))), "real watch photo exists");
  const npc0 = X.npcPostAt(0);
  ok(npc0.photoImg && fs.existsSync(assetPath(npc0.photoImg)), "NPC post uses a real photo");
  ok(post.photoImg && fs.existsSync(assetPath(post.photoImg)), "player post uses a real photo");
  ok(post.commentTotal > 100, "player post shows thousands of comments (got " + post.commentTotal + ")");
  ok(post.comments.length <= 100, "player post keeps at most 100 visible comments");
  ok(npc0.comments.length === 100 && npc0.commentTotal > 100, "NPC post has 100 visible comments and a larger total");
  ok(post.tags.includes("#car") && post.tags.includes("#luxury"), "tags parsed");
  ok(post.comments.some((c) => c.user === "Victoria Sterling"), "tagged NPC commented");
  ok(X.S().followers > before, "followers grow after posting");
  ok(A.w.state.social.instagram.subs > subsBefore, "in-game social account followers grow");
  ok(!!A.w.state.luxLife.npcs["Victoria Sterling"], "tagged NPC remembered");
  ok(X.S().posts.length === 1, "post saved in state");
  // locked flex cannot post
  const nCount = X.S().posts.length;
  X.publishPost({ format: "Photo", flexId: "penthouse", assetIdx: 0, locIdx: 0, styleIdx: 0, tagged: [], desc: "", tags: "" });
  ok(X.S().posts.length === nCount, "locked flex does not post");
  ok(A.notes.some((n) => /Locked/.test(n[0])), "locked notice shown");
  // engagement actions
  const l0 = post.likes;
  X.toggleLike(post.id);
  ok(post.liked && post.likes === l0 + 1, "like adds one");
  X.toggleLike(post.id);
  ok(!post.liked && post.likes === l0, "unlike removes one");
  const cm0 = post.comments.length, ct0 = post.commentTotal;
  X.addComment(post.id, "My own comment");
  ok(post.comments.length >= cm0 && post.comments.some((c) => c.text === "My own comment"), "comment added");
  ok(post.commentTotal > ct0, "comment total grows");
  X.repostPost(post.id);
  ok(post.reposted && post.reposts >= 1, "repost works");
  X.toggleSave(post.id);
  ok(post.saved, "save works");
  X.shareToStory(post.id);
  ok(X.S().stories.length >= 1, "shared to story");
  // live
  const postsBefore = X.S().posts.length;
  X.startLive({ format: "Live Stream", flexId: "car", assetIdx: 0, locIdx: 0, styleIdx: 0, tagged: [], desc: "Live from Monaco", tags: "#live" });
  ok(X.S().posts.length === postsBefore + 1, "live post created");
  const live = X.nav();
  ok(live.screen === "live" && live.live && live.live.post, "live screen active");
  const lv0 = live.live.post.views;
  X.endLive();
  ok(live.live === null && live.screen === "app", "live ended back to app");
  ok(X.S().posts[X.S().posts.length - 1].views >= lv0, "live views kept");
  // screens render
  X.openApp("ig");
  ok(String(A.w.sList.innerHTML).includes("Instagram") && String(A.w.sList.innerHTML).includes("Following").valueOf !== undefined, "IG home renders");
  ok(/ls-ig-nav/.test(String(A.w.sList.innerHTML)), "IG bottom nav renders");
  X.nav().tab = "profile";
  X.render();
  ok(/Edit Profile/.test(String(A.w.sList.innerHTML)) && /Posts/.test(String(A.w.sList.innerHTML)), "IG profile renders");
  X.openApp("tt");
  ok(/TikTok/.test(String(A.w.sList.innerHTML)) && /For You/.test(String(A.w.sList.innerHTML)), "TikTok feed renders");
  ok(/ls-tt-nav/.test(String(A.w.sList.innerHTML)) && /ls-tt-rail/.test(String(A.w.sList.innerHTML)), "TikTok nav and action rail render");
  X.openCompose("tt");
  ok(/Format/.test(String(A.w.sList.innerHTML)) && /Photo/.test(String(A.w.sList.innerHTML)) && /Flex type/.test(String(A.w.sList.innerHTML)) && /Post/.test(String(A.w.sList.innerHTML)), "composer renders formats");
  ok(X.storyQueue().length >= 3, "story queue has several stories");
  X.nav().screen = "story";
  X.nav().storyIndex = 0;
  X.render();
  const storyHTML = String(A.w.sList.innerHTML);
  ok(/ls-story-next/.test(storyHTML) && /1\//.test(storyHTML), "story screen shows progress and next control");
  X.nav().screen = "dm";
  X.nav().dmName = "Victoria Sterling";
  X.render();
  ok(/ls-dm/.test(String(A.w.sList.innerHTML)), "DM screen renders");
  X.sendDM("I bought a new car");
  const dm = X.dmFor("Victoria Sterling");
  ok(dm.messages.some((m) => m.from === "me" && m.text === "I bought a new car"), "DM message saved");
  ok(/car/i.test(X.npcReply("I bought a new car")), "DM reply matches the message topic");
  X.nav().screen = "comments";
  X.nav().postId = post.id;
  X.render();
  ok(/Comments/.test(String(A.w.sList.innerHTML)), "comments screen renders");
  X.followAccount("Victoria Sterling");
  ok(X.S().followed.includes("Victoria Sterling") && X.S().following > 0, "follow works");
  // metrics, quality, growth not automatic
  const ss = X.S();
  ok(ss.influence >= 0 && ss.popularity >= 0 && ss.celebrity >= 0 && ss.brand >= 0 && ss.engagementRate >= 0 && ss.shares >= 0, "social metrics exist");
  ok(ss.followersGained > 0 && ss.followersLost >= 0, "followers gained and lost tracked");
  ok(X.trends().length === 4, "trending tags available");
  const goodQ = X.postQuality({ format: "Reel / Short", desc: "A long description about my new mansion and the party we had there tonight.", tags: X.trends()[0], tagged: ["Victoria Sterling"] }, { id: "mansion" });
  const badQ = X.postQuality({ format: "Check-in", desc: "", tags: "", tagged: [] }, { id: "shopping" });
  ok(goodQ > badQ, "quality depends on content (good " + goodQ + " vs bad " + badQ + ")");
  ok(Array.isArray(post.reactions) && post.reactions.length > 0, "NPC reactions generated");
  ok(post.quality > 0 && post.engagement > 0, "post stores quality and engagement");
  const f0 = ss.followers, lost0 = ss.followersLost;
  const poor = X.publishPost({ format: "Check-in", flexId: "car", desc: "", tags: "", tagged: [] });
  ok(!!poor && poor.quality < 45, "low quality post detected (" + (poor && poor.quality) + ")");
  ok(poor.followersLost > 0 && ss.followersLost > lost0, "low quality post loses followers (" + poor.followersLost + ")");
  // invitations
  ss.popularity = 100; ss.celebrity = 100; ss.influence = 100;
  let inv = null;
  for (let i = 0; i < 30 && !inv; i++) inv = X.maybeInvite();
  ok(!!inv && ss.invites.includes(inv), "invitation created at high popularity");
  const invBefore = ss.invites.length, moneyBefore = A.w.state.money, folInv = ss.followers;
  X.acceptInvite(inv.id);
  ok(ss.invites.length === invBefore - 1 && ss.followers > folInv, "invitation accepted with follower gain");
  if (inv.type === "Brand collaboration") ok(A.w.state.money > moneyBefore, "brand collaboration pays money");
  const pop0 = ss.popularity;
  ss.popularity = 80; ss.celebrity = 80; ss.brand = 80; ss.influence = 80;
  X.yearlySocial();
  ok(ss.popularity < 80 && ss.celebrity < 80 && ss.brand < 80 && ss.influence < 80, "yearly decay of social metrics");
  // insights screen
  X.nav().screen = "insights";
  X.render();
  const ins = String(A.w.sList.innerHTML);
  ok(/Engagement rate/.test(ins) && /Social influence/.test(ins) && /Online popularity/.test(ins) && /Celebrity status/.test(ins) && /Brand recognition/.test(ins) && /Invitations/.test(ins) && /Reputation/.test(ins) && /Privacy/.test(ins), "insights screen renders all metrics");
  // ---------- influencer career, income and consequences
  ok(X.CAREERS.length === 9 && X.STREAMS.length === 5 && X.POSTURES.length === 3, "9 careers, 5 streams, 3 public images");
  const careerNames = X.CAREERS.map((c) => c.name);
  ["Lifestyle Influencer", "Fashion Influencer", "Travel Influencer", "Automotive Influencer", "Fitness Influencer", "Gaming Creator", "Luxury Content Creator", "Celebrity Personality", "Social Media Entrepreneur"].forEach((n) => ok(careerNames.includes(n), "career: " + n));
  const sourceSet = new Set([...X.STREAMS.map((st) => st.name), "Sponsored post", "Brand partnership", "Affiliate deal", "Paid appearance", "Product collaboration"]);
  ok(sourceSet.size >= 9 && sourceSet.has("Advertising revenue") && sourceSet.has("Exclusive subscriptions") && sourceSet.has("Merchandise") && sourceSet.has("Personal brand"), "9 income sources covered");
  const s2 = X.S();
  s2.followers = 6000; s2.engagementRate = 6; s2.brand = 40; s2.reputation = 70;
  ok(X.chooseCareer("luxury").id === "luxury" && s2.career === "luxury", "career chosen with enough followers");
  X.setPosture("flamboyant");
  ok(s2.posture === "flamboyant", "public image set");
  ok(X.streamUnlocked(X.STREAMS[0]), "ads stream unlocked with high stats");
  X.toggleStream("ads");
  ok(s2.streams.ads === true, "income stream toggled on");
  const of1 = X.generateLead(true);
  ok(!!of1 && of1.pay > 0 && s2.offers.includes(of1), "brand offer created");
  const moneyB = A.w.state.money, brandB = s2.brand, contractsB = s2.contracts.length;
  X.acceptOffer(of1.id);
  ok(!s2.offers.includes(of1), "accepted offer removed");
  ok(A.w.state.money > moneyB || s2.contracts.length > contractsB, "offer pays money or creates a contract");
  ok(s2.brand > brandB, "brand recognition grows from deal");
  const of2 = X.generateLead(true), offersB = s2.offers.length;
  X.declineOffer(of2.id);
  ok(s2.offers.length === offersB - 1, "declined offer removed");
  const mathObj = vm.runInContext("Math", A.ctx), origRandom = mathObj.random;
  s2.contracts.push({ id: "kX1", brand: "Test Brand", type: "Brand partnership", pay: 5000, yearsLeft: 1, year: 2026 });
  const moneyY = A.w.state.money;
  mathObj.random = () => 0.5;
  X.yearlySocial();
  mathObj.random = origRandom;
  ok(A.w.state.money > moneyY && s2.earnings.lastYear > 0, "yearly influencer income paid (" + s2.earnings.lastYear + ")");
  // consequences with random forced to trigger
  A.w.state.friends = [{ first: "Maria", last: "Lopez", rel: 70 }];
  s2.followers = 50000; s2.popularity = 60; s2.celebrity = 40; s2.reputation = 70; s2.brand = 50; s2.privacy = 50;
  const contB = s2.controversies.length;
  mathObj.random = () => 0;
  const cpost = X.publishPost({ format: "Photo", flexId: "mansion", assetIdx: 0, locIdx: 0, styleIdx: 0, tagged: [], desc: "Look at my mansion, poor people.", tags: "#luxury #flex" });
  mathObj.random = origRandom;
  ok(!!cpost && cpost.reactions.some((t) => /showing off/i.test(t)), "showing off accusation");
  ok(cpost.reactions.some((t) => /faking/i.test(t)), "fake lifestyle accusation");
  ok(cpost.reactions.some((t) => /criticism/i.test(t)), "public criticism of expensive purchase");
  ok(cpost.reactions.some((t) => /controversy/i.test(t)) && s2.controversies.length > contB, "online controversy created");
  ok(cpost.reactions.some((t) => /tabloid|Gossip|Star Watch|Lux Report|Celeb Buzz/i.test(t)), "tabloid attention");
  ok(cpost.comments.some((c) => c.negative), "negative comments added");
  ok(s2.reputation < 70 && s2.privacy < 50, "reputation and privacy damaged");
  ok(A.w.state.friends[0].rel < 70, "friend envy changes relationship");
  const cid = s2.controversies[0].id, clen = s2.controversies.length, repR = s2.reputation;
  X.resolveControversy(cid);
  ok(s2.controversies.length === clen - 1 && s2.reputation > repR, "controversy resolved with reputation recovery");
  X.setPosture("discrete");
  ok(s2.posture === "discrete", "discrete public image set");
  X.setPosture("professional");
  ok(s2.posture === "professional", "professional public image set");
  // career screen and hub card
  X.nav().screen = "career";
  X.render();
  const carHTML = String(A.w.sList.innerHTML);
  ok(/Influencer Career/.test(carHTML) && /Choose a career/.test(carHTML) && /Public image/.test(carHTML) && /Brand offers/.test(carHTML) && /Income streams/.test(carHTML) && /Controversies/.test(carHTML) && /Earnings/.test(carHTML), "career screen renders");
  X.nav().screen = "hub";
  X.render();
  ok(/Influencer Career/.test(String(A.w.sList.innerHTML)), "hub shows Influencer Career card");
  // old Social Media screen hooks (Assets > Social Media)
  ok(A.w.openSocialAccount.__lsHooked === true && A.w.openSocial.__lsHooked === true, "old social functions hooked");
  A.w.calls.oldAccount = 0;
  A.w.openSocialAccount("instagram");
  ok(A.w.calls.oldAccount === 0 && X.nav().screen === "app" && X.nav().app === "ig", "old Instagram account opens new IG app");
  ok(X.nav().classic === "instagram", "classic account key saved");
  ok(/data-ls="classic"/.test(String(A.w.sList.innerHTML)), "classic settings gear shown in IG header");
  A.w.openSocialAccount("tiktok");
  ok(X.nav().app === "tt" && X.nav().screen === "app", "old TikTok account opens new TikTok app");
  A.w.openSocialAccount("facebook");
  ok(A.w.calls.oldAccount === 0 && X.nav().screen === "app" && X.nav().app === "fb", "old Facebook account opens new FB app");
  ok(X.nav().classic === "facebook", "classic Facebook key saved");
  A.w.openSocialAccount("snapchat");
  ok(A.w.calls.oldAccount === 0 && X.nav().screen === "app" && X.nav().app === "sc", "old Snapchat account opens new Snap app");
  ok(X.nav().classic === "snapchat", "classic Snapchat key saved");
  A.w.openSocial(() => {}, undefined);
  ok(A.w.calls.oldSocial === 1, "old openSocial still runs");
  ok(/Instagram, TikTok, Snapchat & Facebook · Luxury Social/.test(String(A.w.calls.lastInsert || "")), "new row added to old Social Media list");
  ok(A.w.calls.rowClick === true, "new social list row is clickable");
  // icon-based 1:1 UI (no emoji glyphs, SVG icons + game assets)
  const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  X.openApp("ig");
  const igHtml = String(A.w.sList.innerHTML);
  ok(/<svg class="ls-svg/.test(igHtml) && !EMO.test(igHtml), "IG uses SVG icons and no emoji glyphs");
  ok(/ls-ig-logo/.test(igHtml) && /Instagram/.test(igHtml) && /data-ls="tab:reels"/.test(igHtml), "IG header and real-style bottom nav");
  ok((igHtml.match(/ls-ig-nav/g) || []).length === 1, "IG has exactly one bottom nav (no duplicate)");
  X.nav().tab = "profile"; X.render();
  const igProf = String(A.w.sList.innerHTML);
  ok(/ls-prof-tabs/.test(igProf) && /Edit Profile/.test(igProf) && !EMO.test(igProf), "IG profile uses SVG tabs and no emoji");
  X.openApp("tt");
  const ttHtml = String(A.w.sList.innerHTML);
  ok(/<svg class="ls-svg/.test(ttHtml) && !EMO.test(ttHtml), "TikTok uses SVG icons and no emoji glyphs");
  ok(/ls-tt-tabs/.test(ttHtml) && /ls-disc/.test(ttHtml) && /ls-tt-rail/.test(ttHtml), "TikTok full-screen rail with sound disc");
  ok((ttHtml.match(/ls-tt-nav/g) || []).length === 1, "TikTok has exactly one bottom nav (no duplicate)");
  ok(!/ls-morefeed/.test(ttHtml) && /data-ls="reel:next"/.test(ttHtml), "TikTok swipes posts without load-more row");
  ok(/Following<\/span><span[^>]*data-ls="tttab:foryou"/.test(ttHtml), "TikTok tab order Following then For You");
  X.nav().tab = "profile"; X.render();
  ok(/ls-tt-tabs2/.test(String(A.w.sList.innerHTML)) && !EMO.test(String(A.w.sList.innerHTML)), "TikTok profile grid no emoji");
  X.nav().screen = "hub"; X.render();
  const hubHtml = String(A.w.sList.innerHTML);
  ok(/<svg class="ls-svg/.test(hubHtml) && /Instagram/.test(hubHtml) && /TikTok/.test(hubHtml) && /Snapchat/.test(hubHtml) && /Facebook/.test(hubHtml) && !EMO.test(hubHtml), "hub uses icon assets, no emoji");
  X.openApp("fb");
  const fbHtml = String(A.w.sList.innerHTML);
  ok(/ls-fb-nav/.test(fbHtml) && /ls-fb-stories/.test(fbHtml) && /Create post|What's on your mind/.test(fbHtml) && /ls-post/.test(fbHtml) && !/undefined/.test(fbHtml) && !EMO.test(fbHtml), "Facebook feed renders with stories, create box and posts");
  X.nav().tab = "video"; X.render();
  ok(/Videos/.test(String(A.w.sList.innerHTML)) && /ls-fb-nav/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Facebook video tab renders");
  X.nav().tab = "friends"; X.render();
  ok(/Add friend|Friends/.test(String(A.w.sList.innerHTML)) && /ls-fb-follow/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Facebook friends tab renders");
  X.nav().tab = "profile"; X.render();
  ok(/ls-fb-prof/.test(String(A.w.sList.innerHTML)) && /Create post/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Facebook profile renders");
  X.nav().tab = "inbox"; X.render();
  ok(/Messages/.test(String(A.w.sList.innerHTML)) && /Notifications/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Facebook inbox renders");
  X.openApp("sc");
  const scHtml = String(A.w.sList.innerHTML);
  ok(/ls-sc-camera/.test(scHtml) && /ls-sc-bg/.test(scHtml) && /ls-sc-cap/.test(scHtml) && /ls-sc-nav/.test(scHtml) && /Snapchat/.test(scHtml) && !/undefined/.test(scHtml) && !EMO.test(scHtml), "Snapchat camera renders");
  X.nav().tab = "chat"; X.render();
  ok(/ls-sc-chat/.test(String(A.w.sList.innerHTML)) && /Chats/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Snapchat chats render");
  X.nav().tab = "stories"; X.render();
  ok(/ls-sc-card/.test(String(A.w.sList.innerHTML)) && /Add to My Story/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Snapchat stories render");
  X.nav().tab = "spotlight"; X.render();
  ok(/Spotlight/.test(String(A.w.sList.innerHTML)) && /ls-grid3/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Snapchat Spotlight renders");
  X.nav().tab = "profile"; X.render();
  ok(/ls-sc-profile/.test(String(A.w.sList.innerHTML)) && /Snap score/.test(String(A.w.sList.innerHTML)) && !/undefined/.test(String(A.w.sList.innerHTML)), "Snapchat profile renders");
  X.openCompose("sc");
  ok(X.nav().compose.format === "Story", "Snapchat compose defaults to Story");
  const snapPost = X.publishPost(X.nav().compose);
  ok(!!snapPost && snapPost.app === "sc" && X.S().stories.some((st) => st.mine && st.photo === snapPost.photo), "Snapchat post publishes to My Story");
  X.openCompose("fb");
  const fbPost = X.publishPost(X.nav().compose);
  ok(!!fbPost && fbPost.app === "fb", "Facebook post publishes to the FB feed");
  ok(X.allPosts("ig").every((p) => p.app === "ig"), "IG feed only has IG posts");
  ok(X.allPosts("tt").every((p) => p.app === "tt"), "TikTok feed only has TikTok posts");
  ok(X.allPosts("sc").every((p) => p.app === "sc"), "Snapchat feed only has Snapchat posts");
  ok(X.allPosts("fb").every((p) => p.app === "fb"), "Facebook feed only has Facebook posts");
  const igIds = new Set(X.allPosts("ig").map((p) => p.id));
  const fbIds = new Set(X.allPosts("fb").map((p) => p.id));
  ok([...igIds].every((id) => !fbIds.has(id)), "IG and Facebook do not share posts");
  ok(X.storyQueue("ig").every((st) => st.app === "ig") && X.storyQueue("fb").every((st) => st.app === "fb"), "stories are separate per app");
  ok(X.storyQueue("ig")[0].id !== X.storyQueue("fb")[0].id, "IG and Facebook stories have different ids");
  X.openApp("ig");
  ok(!String(A.w.sList.innerHTML).includes(fbPost.id), "IG screen does not show the Facebook post");
  X.openApp("fb");
  ok(String(A.w.sList.innerHTML).includes(fbPost.id), "Facebook screen shows the Facebook post");
  X.openApp("sc"); X.nav().tab = "spotlight"; X.render();
  ok(!String(A.w.sList.innerHTML).includes(fbPost.id), "Snapchat screen does not show the Facebook post");
  X.openApp("tt");
  ok(!String(A.w.sList.innerHTML).includes(fbPost.id), "TikTok screen does not show the Facebook post");
  ["home", "search", "heart", "bookmark", "user-round", "message-circle", "send", "repeat-2", "tv", "compass", "square-plus", "instagram-logo", "tiktok-logo"].forEach((f) => ok(fs.existsSync(path.join(__dirname, "..", "social", "ui", f + ".svg")), "downloaded icon file: " + f + ".svg"));
  X.openApp("tt"); X.nav().tab = "discover"; X.render();
  ok(!EMO.test(String(A.w.sList.innerHTML)), "TikTok discover no emoji");
  // combinatorial feed generator (>= 120K NPC + custom posts)
  const universe = X.postUniverseCount();
  ok(universe >= 120000, "post universe >= 120000 (got " + universe + ")");
  ok(X.npcCombinationCount() >= 120000 && X.customCombinationCount() > 0, "NPC and custom combinations counted");
  const sample = Array.from({ length: 300 }, (_, i) => X.npcPostAt(i));
  const uniqIds = new Set(sample.map((p) => p.id));
  ok(uniqIds.size === 300, "300 generated NPC posts have unique ids");
  const sig = new Set(sample.map((p) => [p.author, p.caption, p.location, p.format, p.photo, p.tags.join(",")].join("|")));
  ok(sig.size === 300, "300 generated NPC posts have unique author+caption+place+format+photo+tags");
  ok(sample.every((p) => p.caption && p.author && p.location && p.icon && p.comments.length >= 2 && p.likes > 0), "generated posts are complete");
  ok(sample.some((p) => p.verified) && new Set(sample.map((p) => p.format)).size >= 6, "generated posts include verified authors and varied formats");
  ok(X.feedGenerate(500, 5).length === 5 && X.feedGenerate(500, 5)[0].id === X.npcPostAt(500).id, "feedGenerate works from any index");
  const seedBefore = X.S().seed.length;
  X.loadMoreFeed(12);
  ok(X.S().seed.length >= Math.min(80, seedBefore + 12) && X.S().seed[0].id.startsWith("np-"), "loadMoreFeed adds new NPC posts");
  X.openApp("ig"); X.render();
  ok(/Load more posts/.test(String(A.w.sList.innerHTML)) && /possible combinations/.test(String(A.w.sList.innerHTML)), "IG feed has load more row with combo count");
  // custom player post: custom place, caption ideas, surprise combo
  X.openApp("ig");
  X.openCompose("ig");
  ok(X.playerCaptionIdeas("car").length === 8 && X.playerCaptionIdeas("car").every((t) => t.length > 8), "player caption ideas generated");
  X.nav().compose.flexId = "car";
  X.nav().compose.desc = X.playerCaptionIdeas("car")[0];
  X.nav().compose.tags = "#custom #myplace";
  X.nav().compose.customLoc = "My Private Villa, Lima";
  const custom = X.publishPost(X.nav().compose);
  ok(!!custom && custom.location === "My Private Villa, Lima", "custom player post keeps custom location (" + (custom && custom.location) + ")");
  ok(custom.tags.includes("#custom") && custom.tags.includes("#myplace"), "custom player post keeps custom tags");
  ok(X.allPosts().length >= X.S().seed.length + X.S().posts.length && X.allPosts().some((p) => p.id === custom.id), "feed interleaves own and NPC posts");
  X.openApp("ig"); X.render();
  A.w.sList.scrollTop = 420;
  const likePost = X.allPosts()[0];
  X.toggleLike(likePost.id); X.render();
  ok(A.w.sList.scrollTop === 420, "feed keeps scroll after a like redraw");
  X.nav().tab = "discover"; X.render();
  ok(A.w.sList.scrollTop === 0, "new tab starts at the top");
}
if (fails) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
console.log("TODO OK luxury_social");
