// ==========================================================================
// Contact form validation
// Works with Netlify Forms when deployed (data-netlify="true" on the form).
// Validates required fields + email format before allowing submission.
// ==========================================================================
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var statusBox = document.getElementById("form-status");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var fields = {
    name: { el: document.getElementById("field-name"), message: "Please enter your name." },
    email: {
      el: document.getElementById("field-email"),
      message: "Please enter a valid email address.",
      validate: function (value) {
        return emailPattern.test(value.trim());
      },
    },
    subject: { el: document.getElementById("field-subject"), message: "Please add a short subject." },
    message: { el: document.getElementById("field-message"), message: "Please write a message." },
  };

  function showError(key) {
    var wrap = fields[key].el.closest(".field");
    wrap.classList.add("has-error");
  }

  function clearError(key) {
    var wrap = fields[key].el.closest(".field");
    wrap.classList.remove("has-error");
  }

  function validateField(key) {
    var field = fields[key];
    var value = field.el.value.trim();
    var valid = value.length > 0 && (field.validate ? field.validate(value) : true);
    if (valid) {
      clearError(key);
    } else {
      showError(key);
    }
    return valid;
  }

  // Live validation once a field has been touched
  Object.keys(fields).forEach(function (key) {
    fields[key].el.addEventListener("blur", function () {
      validateField(key);
    });
    fields[key].el.addEventListener("input", function () {
      var wrap = fields[key].el.closest(".field");
      if (wrap.classList.contains("has-error")) validateField(key);
    });
  });

  form.addEventListener("submit", function (e) {
    var allValid = Object.keys(fields)
      .map(validateField)
      .every(Boolean);

    if (!allValid) {
      e.preventDefault();
      statusBox.textContent = "Please fix the highlighted fields before sending.";
      statusBox.className = "form-status show error";
      var firstInvalid = Object.keys(fields).find(function (key) {
        return fields[key].el.closest(".field").classList.contains("has-error");
      });
      if (firstInvalid) fields[firstInvalid].el.focus();
      return;
    }

    // If there's no real form backend (e.g. running locally, not on Netlify),
    // fall back to a friendly inline confirmation instead of a network error.
    if (!navigator.onLine || form.getAttribute("data-static-preview") === "true") {
      e.preventDefault();
      statusBox.textContent = "Message ready to send — once deployed on Netlify, this form delivers straight to your inbox.";
      statusBox.className = "form-status show success";
      form.reset();
    }
    // Otherwise allow the native/Netlify submission to proceed.
  });
})();
