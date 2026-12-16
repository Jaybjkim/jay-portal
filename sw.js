// 제이부동산 포털 - 알림 담당 (앱이 꺼져 있어도 일정 알림을 받아서 띄움)
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
importScripts("./config.js");

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

firebase.initializeApp(self.JAY_CFG.firebase);
var messaging = firebase.messaging();

function setBadge(v) {
  try {
    var n = parseInt(v, 10);
    if (!self.navigator.setAppBadge) return Promise.resolve();
    return n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge();
  } catch (e) { return Promise.resolve(); }
}

// 서버(업무프로그램)가 보낸 알림: { title, body, badge(오늘 남은 내 일정 수), tag }
messaging.onBackgroundMessage(function (payload) {
  var d = (payload && payload.data) || {};
  return Promise.all([
    d.badge !== "" && d.badge != null ? setBadge(d.badge) : Promise.resolve(),
    self.registration.showNotification(d.title || "제이부동산", {
      body: d.body || "", tag: d.tag || "jay", renotify: true,
      icon: "./icon-192.png", badge: "./icon-192.png", data: { url: d.url || "./" }
    })
  ]);
});

// 알림을 누르면 앱을 엶 (이미 열려 있으면 그 창으로). 게시판 알림이면 그 글을 바로 엶 (url = "./?b=글번호")
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ("focus" in list[i]) { try { list[i].postMessage({ jayOpen: url }); } catch (x) {} return list[i].focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
