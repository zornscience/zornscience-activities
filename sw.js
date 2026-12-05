// The offline service worker for activities.zornscience.org (cache first). shared/zsa-offline.js registers it from
// every page, with the site root as its scope.
//   Bundles: the published site is split into bundles (tools/build-offline.js): shared (the shared engine, styles and
//   font), home (the landing page) and one per activity folder. Opening a page online stores shared, home (the
//   installed app opens on the landing page, so it must launch offline whichever page it was installed from) and that
//   page's bundle (the page asks once it has loaded), so the activity then works offline in English and in Spanish (both
//   come from the same files).
//   Cache first: a file in a stored bundle comes from the cache, never the network. Anything else goes to the
//   network as usual, and nothing else is stored. A navigation reads the page file whatever its query, so
//   ?lang=es, ?check=1, ?embed=1 and from= all open offline.
//   Integrity: each download must match the SHA-256 start in the table, or the bundle is not stored (a deploy that
//   is still spreading never leaves a mixed version in the cache). A bundle's cache is named after the hash of its
//   file list, so a changed activity gets a new cache and an unchanged one keeps its own.
//   Status: a page asks with "zsa-offline:store" and the worker answers {type: "zsa-offline:status", ok}, ok being true
//   only when shared, home and the page's bundle are all whole, so the page can say whether it will open offline.
//   Updates: a deploy changes this file's table, so the browser installs the new worker on the next online visit.
//   It refreshes each bundle this browser has kept, then takes over and removes the old caches; the page open at
//   that moment was already read from the old cache, so an update shows from the next visit (the cost of cache first).
//   Old releases: a bundle whose refresh failed keeps its old cache, so its lab still opens offline. Its marker names
//   the shared bundle of the release it belongs to, and that old shared cache is kept as long as such an old copy
//   needs it, so the old page loads its own old scripts and its own old shared files, never a mix of two releases.
//   Once the lab is refreshed, its old copy goes, and so does the old shared cache when nothing else needs it.
// In the repository the table is null and the worker does nothing: it has no fetch listener, so the browser sends
// every request straight to the network without waking it (the browser tests rely on this, so page.route sees every
// request). tools/build-site.js writes the table into the published copy. The worker sends no cookies and never touches another origin (the ACT history calls to
// zornscience.org pass straight through).
(function () {
  "use strict";
  var BUNDLES = null; // tools/build-site.js replaces this line
  var PREFIX = "zsa-offline-";
  var NAME = /^zsa-offline-(.+)-([0-9a-f]{16})$/;
  var scope = new URL(self.registration.scope);
  var marker = new URL("zsa-offline-complete", scope).href; // stored last, so a bundle with it is whole
  var index = {}, pending = {}, complete = {}, stamped = {};
  var LIMIT = 4; // downloads in flight at once while a bundle is stored, so a slow connection is not flooded
  if (BUNDLES) Object.keys(BUNDLES).forEach(function (name) {
    Object.keys(BUNDLES[name].files).forEach(function (file) { (index[file] = index[file] || []).push(name); });
  });

  function cacheName(name) { return PREFIX + name + "-" + BUNDLES[name].hash; }
  function address(file) { return new URL(file, scope).href; }
  // A URL's path from the site root, with index.html for a folder; null outside the site.
  function fileOf(url) {
    var u = new URL(url);
    if (u.origin !== scope.origin || u.pathname.indexOf(scope.pathname) !== 0) return null;
    var file;
    try { file = decodeURIComponent(u.pathname.slice(scope.pathname.length)); } catch (e) { return null; } // a malformed address
    return file === "" || file.slice(-1) === "/" ? file + "index.html" : file;
  }
  // The ?v= values this release's pages use for a file (the table's "vers"), or null when none of its pages carry one.
  // A page from a newer release asks for the same path with another value: that request must not be answered with
  // this release's copy, or the new page runs against old shared code during a deploy.
  function versionsOf(file) {
    var found = null;
    (index[file] || []).forEach(function (name) { var v = BUNDLES[name].vers && BUNDLES[name].vers[file]; if (v) found = (found || []).concat(v); });
    return found;
  }
  function bundleOf(file) { return file.indexOf("/") < 0 ? "home" : file.split("/")[0]; }
  function hex(buffer) {
    return Array.from(new Uint8Array(buffer).slice(0, 8), function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
  }
  // Whether this bundle's cache has its marker (remembered once true: a whole cache stays whole).
  function whole(name) {
    if (complete[name]) return Promise.resolve(true);
    var cn = cacheName(name);
    return caches.has(cn).then(function (has) {
      return has && caches.open(cn).then(function (cache) { return cache.match(marker); }).then(Boolean);
    }).then(function (ok) { if (ok) complete[name] = true; return ok; });
  }
  // The marker's text: the hash of the shared bundle of the release that stored (or last confirmed) the bundle. An old
  // copy kept after a failed refresh finds its own shared files by it. A marker from before this was written is empty.
  function release() { return BUNDLES.shared.hash; }
  // The shared hash a whole cache's marker names: "" when the cache is not whole or its marker is an older empty one.
  function releaseOf(cn) {
    return caches.has(cn).then(function (has) {
      return has ? caches.open(cn).then(function (cache) { return cache.match(marker); }) : undefined;
    }).then(function (hit) { return hit ? hit.text() : ""; }).then(function (text) { return /^[0-9a-f]{16}$/.test(text) ? text : ""; }, function () { return ""; });
  }
  // Whether a cache, of any release, is whole (has its marker).
  function wholeCache(cn) {
    return caches.has(cn).then(function (has) {
      return has && caches.open(cn).then(function (cache) { return cache.match(marker); }).then(Boolean);
    });
  }
  // Older caches of a bundle (another hash), and caches of bundles the site no longer has. keep(name) says whether a
  // bundle's old caches may go (its new cache is whole). An old shared cache is different: it stays while a kept old
  // copy of another bundle names it in its marker (that old page still needs its own shared files), and it goes,
  // whatever keep says, once nothing names it and this release's shared cache is whole.
  function stale(keep) {
    return caches.keys().then(function (names) {
      var drop = {}, pinned = {};
      names.forEach(function (cn) {
        var m = cn.match(NAME);
        if (!m || m[1] === "shared" || (BUNDLES[m[1]] && m[2] === BUNDLES[m[1]].hash)) return;
        if (!BUNDLES[m[1]] || keep(m[1])) drop[cn] = true;
      });
      // The old copies that stay, and the shared release each one needs.
      var kept = names.filter(function (cn) {
        var m = cn.match(NAME);
        return m && m[1] !== "shared" && BUNDLES[m[1]] && m[2] !== BUNDLES[m[1]].hash && !drop[cn];
      });
      return Promise.all(kept.map(function (cn) { return releaseOf(cn).then(function (h) { if (h) pinned[h] = true; }); })).then(function () {
        return whole("shared");
      }).then(function (sharedWhole) {
        names.forEach(function (cn) {
          var m = cn.match(NAME);
          if (m && m[1] === "shared" && m[2] !== BUNDLES.shared.hash && !pinned[m[2]] && (sharedWhole || keep("shared"))) drop[cn] = true;
        });
        return Promise.all(Object.keys(drop).map(function (cn) { return caches.delete(cn); }));
      });
    });
  }

  // Runs task on every item with at most LIMIT running at once, in order of start. Resolves with the results in the
  // items' order; the first failure rejects, and no further task starts after it.
  // The limit is worker-wide: bundles stored at the same time (an update refreshing several saved activities) share
  // the same LIMIT slots, so a slow connection is not flooded by one bundle per activity.
  var active = 0, waiting = [];
  function slot(task) {
    return new Promise(function (resolve, reject) {
      function start() {
        active++;
        task().then(resolve, reject).then(function () {
          active--;
          if (waiting.length) waiting.shift()();
        });
      }
      if (active < LIMIT) start(); else waiting.push(start);
    });
  }
  function pool(items, task) {
    var results = new Array(items.length), next = 0, failed = false;
    function run() {
      if (failed || next >= items.length) return Promise.resolve();
      var i = next++;
      return slot(function () { return task(items[i]); }).then(function (r) { results[i] = r; return run(); }, function (error) { failed = true; throw error; });
    }
    var runners = [];
    for (var k = 0; k < Math.min(LIMIT, items.length); k++) runners.push(run());
    return Promise.all(runners).then(function () { return results; });
  }
  // Writes this release's shared hash into a whole bundle's marker, once per worker.
  function stamp(name) {
    if (stamped[name]) return Promise.resolve();
    stamped[name] = true;
    return caches.open(cacheName(name)).then(function (cache) { return cache.put(marker, new Response(release())); }).then(null, function () {});
  }

  // Stores a bundle (once at a time). Resolves true when the bundle is whole, false when it could not be stored
  // (offline, a file missing or changed, storage full); a later visit tries again. It never removes older caches:
  // during an update the previous worker still serves open pages from them, so only the active worker does that
  // (activate, and refresh below).
  function store(name) {
    if (!BUNDLES || !BUNDLES[name]) return Promise.resolve(false);
    if (pending[name]) return pending[name];
    var cn = cacheName(name), files = BUNDLES[name].files;
    pending[name] = whole(name).then(function (done) {
      // Already whole (an unchanged bundle carried over from an earlier release): its marker now names this release's
      // shared bundle, so if a later refresh fails, the copy kept is matched with the shared files it last ran with.
      if (done) return stamp(name).then(function () { return true; });
      return pool(Object.keys(files), function (file) {
        return fetch(new Request(address(file), {cache: "reload", credentials: "omit"})).then(function (res) {
          if (!res.ok || res.redirected) throw new Error(file + ": " + res.status);
          return res.clone().arrayBuffer().then(function (body) { return crypto.subtle.digest("SHA-256", body); }).then(function (digest) {
            if (hex(digest) !== files[file]) throw new Error(file + " does not match this version");
            return [file, res];
          });
        });
      }).then(function (got) {
        return caches.open(cn).then(function (cache) {
          return Promise.all(got.map(function (g) { return cache.put(address(g[0]), g[1]); }))
            .then(function () { return cache.put(marker, new Response(release())); });
        });
      }).then(function () {
        complete[name] = true; stamped[name] = true;
        return true;
      }, function () {
        return caches.delete(cn).then(function () { return false; });
      });
    }).then(function (ok) { delete pending[name]; return ok; });
    return pending[name];
  }

  // Install: store shared (required), home (the installed app's start page), every bundle this browser already kept
  // (an update), and the bundles of the pages open now (the first visit, before this worker controls them).
  self.addEventListener("install", function (event) {
    if (!BUNDLES) { self.skipWaiting(); return; }
    event.waitUntil(Promise.all([caches.keys(), self.clients.matchAll({type: "window", includeUncontrolled: true})]).then(function (found) {
      var want = {};
      found[0].forEach(function (cn) { var m = cn.match(NAME); if (m && BUNDLES[m[1]]) want[m[1]] = true; });
      found[1].forEach(function (client) { var file = fileOf(client.url); if (file && BUNDLES[bundleOf(file)]) want[bundleOf(file)] = true; });
      delete want.shared;
      want.home = true;
      return store("shared").then(function (ok) {
        if (!ok) throw new Error("The shared bundle could not be stored.");
        return Promise.all(Object.keys(want).map(store));
      });
    }).then(function () { return self.skipWaiting(); }));
  });

  // Activate: remove old caches whose bundle now has a whole new cache, and caches of removed bundles. An old cache
  // whose refresh failed stays, so that activity keeps working offline until the next online visit stores it.
  self.addEventListener("activate", function (event) {
    if (!BUNDLES) { event.waitUntil(self.clients.claim()); return; }
    event.waitUntil(caches.keys().then(function (names) {
      var ready = {};
      return Promise.all(Object.keys(BUNDLES).filter(function (name) { return names.indexOf(cacheName(name)) >= 0; }).map(function (name) {
        return whole(name).then(function (ok) { ready[name] = ok; });
      })).then(function () { return stale(function (name) { return ready[name]; }); });
    }).then(function () { return self.clients.claim(); }));
  });

  // Stores a bundle and, once it is whole, removes its older caches. Only for the active worker (the fetch and
  // message events below): it is the one serving pages, so nothing still reads the old copies.
  function refresh(name) {
    return store(name).then(function (ok) { return ok ? stale(function (n) { return n === name; }).then(function () { return true; }) : false; });
  }

  // What every visit stores: shared, home (the installed app's start page), then the page's own bundle. Resolves true
  // only when all three are whole, so a page can tell its student whether it will open offline.
  function visit(file) {
    var all = true;
    function step(name) { return refresh(name).then(function (ok) { if (!ok) all = false; }); }
    return step("shared").then(function () { return step("home"); }).then(function () { return step(bundleOf(file)); }).then(function () { return all; });
  }

  // A page asks after it loads (shared/zsa-offline.js), so a page that opened before this worker took over (the
  // first visit, or a second page opened while it was installing) is stored too. Cheap when it already is.
  self.addEventListener("message", function (event) {
    if (!BUNDLES || event.data !== "zsa-offline:store" || !event.source || !event.source.url) return;
    var file = fileOf(event.source.url);
    if (file === null || !BUNDLES[bundleOf(file)]) return;
    // The answer goes back to the page that asked: {type, ok}. ok is true only when its whole bundle is stored.
    event.waitUntil(visit(file).then(function (ok) { return ok; }, function () { return false; }).then(function (ok) {
      try { event.source.postMessage({type: "zsa-offline:status", ok: ok}); } catch (e) { /* the page has gone */ }
    }));
  });

  // Whether the page that asked for a file is of this worker's release: its bundle is stored whole (a bundle is stored
  // only when every download, the page included, matches this release's table). The ?v= check above cannot tell on
  // its own: ?v= is each activity's own version, activities share version numbers, so a shared file is asked for with
  // two dozen values and an activity's next version is usually among them (Beer's Law 1.2.1 to 1.2.2 is). A page whose
  // bundle is not stored came from the network, perhaps from a newer deploy, so its files do too. A request with no
  // page the worker can see is treated as before.
  function pageStored(clientId) {
    if (!clientId || !self.clients.get) return Promise.resolve(true);
    return self.clients.get(clientId).then(function (client) {
      var page = client && client.url ? fileOf(client.url) : null;
      if (page === null) return !client;
      return (index[page] || []).reduce(function (found, name) {
        return found.then(function (ok) { return ok || whole(name); });
      }, Promise.resolve(false));
    }, function () { return true; });
  }

  // A file from a whole cache of this version only: a cache cut short (the browser stopped mid-write) is never read,
  // so a page never mixes stored files with ones from a newer deploy.
  function cached(file) {
    return (index[file] || []).reduce(function (found, name) {
      return found.then(function (hit) {
        if (hit) return hit;
        return whole(name).then(function (ok) { return ok ? caches.open(cacheName(name)).then(function (c) { return c.match(address(file)); }) : undefined; });
      });
    }, Promise.resolve(undefined));
  }

  // A file from any whole cache of this site, of any release: the fallback when the network fails. page is the file of
  // the page that asked (or that is being opened), or null. A page whose bundle is not stored whole for this release
  // but has an older whole copy kept (its refresh failed) is of that older release: its files come first from that
  // copy and then from the shared cache its marker names, so it never runs old page code on this release's shared
  // files. Then this release's stored copy, then any other whole cache (an older version is better than nothing).
  function fallback(file, page) {
    var name = page !== null && page !== undefined && BUNDLES[bundleOf(page)] ? bundleOf(page) : null;
    var first = name ? whole(name).then(function (ours) {
      if (ours) return [];
      return caches.keys().then(function (names) {
        var old = names.filter(function (cn) { var m = cn.match(NAME); return m && m[1] === name && m[2] !== BUNDLES[name].hash; });
        return old.reduce(function (found, cn) {
          return found.then(function (list) {
            if (list.length) return list;
            return releaseOf(cn).then(function (h) {
              return wholeCache(cn).then(function (ok) { return ok ? (h ? [cn, PREFIX + "shared-" + h] : [cn]) : []; });
            });
          });
        }, Promise.resolve([]));
      });
    }) : Promise.resolve([]);
    function from(cn) {
      return wholeCache(cn).then(function (ok) { return ok ? caches.open(cn).then(function (c) { return c.match(address(file)); }) : undefined; });
    }
    return first.then(function (list) {
      return list.reduce(function (found, cn) { return found.then(function (hit) { return hit || from(cn); }); }, Promise.resolve(undefined));
    }).then(function (hit) {
      return hit || cached(file);
    }).then(function (hit) {
      if (hit) return hit;
      return caches.keys().then(function (names) {
        return names.filter(function (cn) { return NAME.test(cn); }).reduce(function (found, cn) {
          return found.then(function (h) { return h || from(cn); });
        }, Promise.resolve(undefined));
      });
    });
  }
  // The file of the page a request came from, or null when the worker cannot place it.
  function pageOf(clientId) {
    if (!clientId || !self.clients.get) return Promise.resolve(null);
    return self.clients.get(clientId).then(function (client) { return client && client.url ? fileOf(client.url) : null; }, function () { return null; });
  }

  if (BUNDLES) self.addEventListener("fetch", function (event) {
    var request = event.request;
    if (request.method !== "GET") return;
    var file = fileOf(request.url);
    if (file === null) return;
    // A folder address without its slash: send it to the slash, as the server would, so relative links still work.
    if (!index[file] && index[file + "/index.html"] && request.mode === "navigate") {
      var u = new URL(request.url);
      event.respondWith(Response.redirect(new URL(u.pathname + "/" + u.search, u).href, 301));
      return;
    }
    if (!index[file]) return;
    var asked = request.mode === "navigate" ? null : new URL(request.url).searchParams.get("v"), known = asked === null ? null : versionsOf(file);
    // Offline, a stored copy is better than nothing: the one of the asking page's own release first (see fallback).
    function rescue(error) {
      return pageOf(event.clientId).then(function (page) { return fallback(file, page); }).then(function (hit) { if (hit) return hit; throw error; });
    }
    // Not this release's copy: take it from the network, and use a stored one only when there is no connection.
    function network() { return fetch(request).catch(rescue); }
    if (known && known.indexOf(asked) < 0) {
      event.respondWith(network());
      return;
    }
    if (request.mode !== "navigate") {
      event.respondWith(pageStored(event.clientId).then(function (ours) {
        if (!ours) return network();
        return cached(file).then(function (hit) { return hit || fetch(request).catch(rescue); });
      }));
      return;
    }
    event.respondWith(cached(file).then(function (hit) {
      if (hit) return hit;
      // Offline, and this version is not stored: an older whole copy of the page is better than nothing. The same goes for a
      // temporary server error (HTTP 5xx, such as a gateway 503 during a deploy): the stored copy opens, and when there is
      // none the server's own answer is shown as before. A 404 or other client error is never replaced.
      function stored(answer, error) {
        return fallback(file, file).then(function (old) { if (old) return old; if (error) throw error; return answer; });
      }
      return fetch(request).then(function (res) { return res.status >= 500 ? stored(res, null) : res; }, function (error) { return stored(null, error); });
    }));
    // Opening a page stores its bundle (with shared and home) for next time, after the page has its answer.
    if (request.mode === "navigate") event.waitUntil(visit(file));
  });
}());
