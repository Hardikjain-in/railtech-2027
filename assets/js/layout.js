/* RAILTech 2027 · Summit edition
   Shared site parts (announcement strip, header, Mission & Vision, footer).
   Edit once here and every page updates. Loaded in <head>, so the parts
   render while the page is parsed (no flash, no build step). */
(function () {
  "use strict";

  var SITE = {
    email: "conference@skduniversity.com",
    iirf: "Support@iirfoundation.org",
    address: "Chak 7 STG, Khushal Nagar, Near Toll Plaza, Suratgarh Road, Pilibanga, Hanumangarh, Rajasthan – 335801, India",
    map: "https://www.google.com/maps/dir/?api=1&destination=Shri+Khushal+Das+University+Hanumangarh+Rajasthan",
    embed: "https://maps.google.com/maps?q=Shri+Khushal+Das+University+Hanumangarh+Rajasthan&t=&z=13&ie=UTF8&iwloc=&output=embed"
  };
  window.RT_SITE = SITE;

  var I = {
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>'
  };
  window.RT_ICON = I;

  var NAV = [
    { label: "Home", href: "index.html", key: "home" },
    { label: "Committee", key: "committee", sub: [
      ["Organizing Committee", "organizing-committee.html", ""],
      ["International Advisory Board", "international-advisory-committee.html", ""],
      ["National Advisory Board", "national-advisory-committee.html", ""],
      ["Technical Program Committee", "technical-program-committee.html", ""]
    ] },
    { label: "Keynote / Guest Speakers", href: "speakers.html", key: "speakers" },
    { label: "Paper Submission", key: "papers", sub: [
      ["Instructions for Authors", "instructions-for-authors.html", ""],
      ["Call for Paper", "call-for-papers.html", ""],
      ["Important Dates", "important-dates.html", ""],
      ["Submission Form", "submission.html", ""],
      ["Registration", "registration.html", ""],
      ["Publication", "publication.html", ""]
    ] },
    { label: "Call for Sponsors", href: "sponsors.html", key: "sponsors" },
    { label: "Venue", key: "venue", sub: [
      ["Conference Venue", "venue.html", ""],
      ["Explore Hanumangarh", "explore-hanumangarh.html", ""],
      ["Transportation", "transportation.html", ""],
      ["Visa", "visa.html", ""]
    ] },
    { label: "SHARE iJ", href: "https://shareij.org/", key: "shareij", ext: true },
    { label: "Contact Us", href: "contact.html", key: "contact" }
  ];

  var TICKER = [
    "<b>RAILTech 2027</b> · International Conference on Responsible Artificial Intelligence, Law and Forensic Technologies",
    "<b>14th &amp; 15th May 2027</b>",
    "Organised by <b>SKD University, Hanumangarh, Rajasthan, India</b>",
    "Managed and Supported by <b>International Innovation Research Foundation (IIRF)</b>",
    "Paper Submission Deadline <b>15 March 2027</b>",
    "Notification of Acceptance <b>5 April 2027</b>",
    "Registration Deadline <b>30 April 2027</b>"
  ];

  function navHTML(page) {
    return NAV.map(function (n, i) {
      if (!n.sub) {
        var ext = n.ext ? ' target="_blank" rel="noopener"' : "";
        return '<li class="' + (n.key === page ? "on" : "") + (n.ext ? " nav__ext" : "") + '"><a href="' + n.href + '"' + ext + (n.key === page ? ' aria-current="page"' : "") + ">" + n.label + "</a></li>";
      }
      var items = n.sub.map(function (s) {
        return '<li><a href="' + s[1] + '"><b>' + s[0] + "</b>" + (s[2] ? "<span>" + s[2] + "</span>" : "") + "</a></li>";
      }).join("");
      return '<li class="dd' + (n.key === page ? " on" : "") + '"><button type="button" aria-expanded="false" aria-controls="dd' + i + '">' + n.label + I.chev +
        '</button><div class="dd__panel" id="dd' + i + '"><ul>' + items + "</ul></div></li>";
    }).join("") + '<li class="nav__m"><a href="registration.html">Register for RAILTech 2027 ' + I.arrow + "</a></li>";
  }

  function define(name, render) {
    if (customElements.get(name)) return;
    customElements.define(name, class extends HTMLElement {
      connectedCallback() { if (!this._done) { this._done = true; this.innerHTML = render(this); } }
    });
  }

  define("rt-ticker", function () {
    var row = TICKER.map(function (t) { return "<span>" + t + "</span>"; }).join("");
    return '<div class="tk" role="region" aria-label="Announcements"><div class="tk__tag"><i></i>Live</div>' +
      '<div class="tk__vp"><div class="tk__tr"><div class="tk__g">' + row + '</div><div class="tk__g" aria-hidden="true">' + row + "</div></div></div></div>";
  });

  define("rt-header", function (el) {
    var page = el.getAttribute("page") || "";
    return '<div class="hd"><div class="wrap hd__in">' +
      '<a class="brand" href="index.html" aria-label="RAILTech 2027 home">' +
      '<img class="brand__rt on-dark" src="assets/img/logos/railtech-white.png" alt="RAILTech" width="1100" height="353">' +
      '<img class="brand__rt on-light" src="assets/img/logos/railtech.png" alt="" width="1100" height="353">' +
      '<span class="brand__div" aria-hidden="true"></span>' +
      '<img class="brand__skd on-dark" src="assets/img/logos/skd-white.png" alt="SKD University" width="957" height="241">' +
      '<img class="brand__skd on-light" src="assets/img/logos/skd.png" alt="" width="957" height="241">' +
      "</a>" +
      '<nav class="nav" aria-label="Main"><ul>' + navHTML(page) + "</ul></nav>" +
      '<a class="btn btn--gold btn--sm hd__cta" href="registration.html">Register ' + I.arrow + "</a>" +
      '<button class="burger" type="button" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>' +
      "</div></div>" +
      '<div class="scrollbar" aria-hidden="true"><i></i></div>';
  });

  define("rt-mv", function () {
    return '<section class="mv" aria-label="Mission and Vision"><div class="wrap mv__in">' +
      '<div class="mv__col"><div class="mv__k">' + I.target + '<span>Our Mission</span></div>' +
      "<p>Our mission is to advance responsible and ethical applications of Artificial Intelligence, strengthen the relationship between law and emerging technologies, and promote innovation in forensic sciences.</p>" +
      "<p>We aim to create a collaborative environment where researchers, legal professionals, forensic experts, academicians and industry leaders can exchange ideas, develop innovative solutions and address the challenges arising from rapid technological transformation.</p>" +
      "<p>We are committed to promoting interdisciplinary research, encouraging transparent and accountable AI systems, supporting technology-driven legal and forensic solutions, and contributing to a safer and more responsible digital society.</p></div>" +
      '<div class="mv__col"><div class="mv__k">' + I.eye + '<span>Our Vision</span></div>' +
      "<p>To establish RAILTech as a recognised international platform for advancing responsible Artificial Intelligence, strengthening legal frameworks and transforming forensic practices through research, technological innovation and global collaboration.</p>" +
      "<p>We envision a future where technology serves society responsibly, legal systems remain adaptive to digital transformation, and forensic innovations contribute to fairness, accuracy and justice.</p>" +
      '<blockquote>“Where Responsible AI Meets Law and Forensic Innovation”</blockquote></div>' +
      "</div></section>";
  });

  define("rt-footer", function () {
    var y = new Date().getFullYear();
    return '<footer class="ft"><div class="wrap">' +
            '<div class="ft__grid">' +
      '<div class="ft__brand"><img src="assets/img/logos/railtech-white.png" alt="RAILTech 2027" width="1100" height="353">' +
      "<p>International Conference on Responsible Artificial Intelligence, Law and Forensic Technologies. Organised by SKD University, Hanumangarh, Rajasthan, India. Managed and Supported by International Innovation Research Foundation (IIRF).</p>" +
      '<div class="ft__org"><img src="assets/img/logos/skd-white.png" alt="SKD University" width="957" height="241"><img class="iirf" src="assets/img/logos/iirf.png" alt="IIRF" width="640" height="378"></div></div>' +
      '<div><h3>Conference</h3><ul><li><a href="organizing-committee.html">Committee</a></li><li><a href="speakers.html">Keynote / Guest Speakers</a></li><li><a href="sponsors.html">Call for Sponsors</a></li><li><a href="venue.html">Venue</a></li><li><a href="https://shareij.org/" target="_blank" rel="noopener">SHARE iJ</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>' +
      '<div><h3>Authors</h3><ul><li><a href="call-for-papers.html">Call for Paper</a></li><li><a href="instructions-for-authors.html">Instructions for Authors</a></li><li><a href="important-dates.html">Important Dates</a></li><li><a href="submission.html">Submission Form</a></li><li><a href="registration.html">Registration</a></li></ul></div>' +
      '<div class="ft__addr"><h3>Address</h3>' +
      '<p class="ico">' + I.pin + "<span><b>Shri Khushal Das University (SKD University)</b><br>" + SITE.address + "</span></p>" +
      '<p class="ico">' + I.mail + '<span><a href="mailto:' + SITE.email + '">' + SITE.email + "</a></span></p>" +
      '<p class="ico">' + I.globe + '<span><a href="https://www.skduniversity.com" target="_blank" rel="noopener">www.skduniversity.com</a></span></p>' +
      '<a class="ft__dir" href="' + SITE.map + '" target="_blank" rel="noopener">Get directions ' + I.arrow + "</a></div>" +
      "</div>" +
      '<div class="ft__bar"><p>© Copyright International Innovation and Research Foundation (IIRF)</p>' +
            '<button class="totop" type="button" aria-label="Back to top">' + I.up + "</button></div>" +
      "</div></footer>";
  });
})();
