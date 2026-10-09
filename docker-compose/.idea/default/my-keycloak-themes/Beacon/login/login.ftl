<#import "template.ftl" as layout>

<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password'); section>

    <script
            src="https://www.google.com/recaptcha/api.js"
            async
            defer>
    </script>
    <#if section = "header">
    <#elseif section = "form">

        <style>
            html,
            body {
                width: 100% !important;
                min-height: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #07090d !important;
            }

            /* Keycloak PatternFly page wrapper */
            .login-pf-page {
                min-height: 100vh !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #07090d !important;
            }

            /* Remove Keycloak default header */
            #kc-header,
            #kc-header-wrapper,
            .login-pf-page-header {
                display: none !important;
            }

            /* Remove default Keycloak card */
            .card-pf {
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                padding: 0 !important;

                border: 0 !important;
                border-radius: 0 !important;
                box-shadow: none !important;

                background: transparent !important;
            }

            /* Keycloak content containers */
            #kc-content,
            #kc-content-wrapper {
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            /* Remove possible PatternFly spacing */
            .login-pf .container,
            .login-pf-page .container {
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            /* Our Beacon page must own the entire viewport */
            .beacon-login-page {
                position: relative;
                width: 100%;
                min-height: 100vh;
                margin: 0;
                padding: 0;
                display: flex;
                background: #07090d;
                overflow: hidden;
            }

            * {
                box-sizing: border-box;
            }

            html,
            body {
                margin: 0;
                padding: 0;
                min-height: 100%;
                background: #07090d;
            }

            body {
                font-family:
                        Inter,
                        -apple-system,
                        BlinkMacSystemFont,
                        "Segoe UI",
                        sans-serif;

                color: #f5f5f5;
            }

            /* ---------- Main Layout ---------- */

            .beacon-login-page {
                min-height: 100vh;
                width: 100%;
                display: flex;
                background: #07090d;
                overflow: hidden;
            }

            /* ---------- Left Brand Panel ---------- */

            .beacon-brand-panel {
                position: relative;
                width: 52%;
                min-width: 0;
                height: 100vh;
                padding: 42px 58px;

                display: flex;
                flex-direction: column;
                justify-content: space-between;

                overflow: hidden;

                background:
                        radial-gradient(
                                circle at 72% 65%,
                                rgba(218, 159, 38, 0.10),
                                transparent 34%
                        ),
                        #080b10;

                border-right: 1px solid #1d2128;
            }


            /* subtle constellation */

            .beacon-stars {
                position: absolute;
                inset: 0;
                pointer-events: none;
                opacity: 0.55;

                background-image:
                        radial-gradient(circle at 12% 18%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 28% 37%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 44% 14%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 67% 23%, #d9a227 0 1px, transparent 1.5px),
                        radial-gradient(circle at 83% 16%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 72% 48%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 20% 76%, #ffffff 0 1px, transparent 1.5px),
                        radial-gradient(circle at 91% 73%, #d9a227 0 1px, transparent 1.5px);
            }

            /* ---------- Logo ---------- */

            .beacon-logo {
                position: relative;
                z-index: 2;

                display: flex;
                align-items: center;
                gap: 12px;

                font-size: 23px;
                font-weight: 700;
                letter-spacing: -0.6px;

                color: #f5f5f5;
            }

            .beacon-logo-mark {
                width: 34px;
                height: 34px;

                display: flex;
                align-items: center;
                justify-content: center;

                color: #e4ad35;
                font-size: 27px;
            }

            /* ---------- Brand Content ---------- */

            .beacon-brand-content {
                position: relative;
                z-index: 2;

                max-width: 610px;
                margin-top: auto;
                margin-bottom: auto;
                padding-top: 80px;
            }

            .beacon-eyebrow {
                margin-bottom: 24px;

                font-size: 12px;
                font-weight: 700;
                letter-spacing: 4px;
                text-transform: uppercase;

                color: #8b929c;
            }

            .beacon-brand-title {
                margin: 0;

                font-size: clamp(46px, 5vw, 76px);
                line-height: 0.98;
                letter-spacing: -3px;
                font-weight: 750;

                color: #f7f7f7;
            }

            .beacon-brand-title span {
                color: #e2aa2f;
            }

            .beacon-brand-description {
                max-width: 510px;
                margin-top: 28px;

                font-size: 17px;
                line-height: 1.7;

                color: #949ba5;
            }

            /* ---------- Feature Rows ---------- */

            .beacon-features {
                margin-top: 42px;

                display: flex;
                flex-direction: column;
                gap: 18px;
            }

            .beacon-feature {
                display: flex;
                align-items: center;
                gap: 15px;
            }

            .beacon-feature-icon {
                width: 40px;
                height: 40px;

                flex-shrink: 0;

                display: flex;
                align-items: center;
                justify-content: center;

                border: 1px solid #292e36;
                border-radius: 11px;

                background: #0e1218;
                color: #e2aa2f;

                font-size: 17px;
            }

            .beacon-feature-text {
                display: flex;
                flex-direction: column;
                gap: 3px;
            }

            .beacon-feature-title {
                font-size: 14px;
                font-weight: 650;
                color: #e9e9e9;
            }

            .beacon-feature-description {
                font-size: 12px;
                color: #777f89;
            }

            /* ---------- Hero Illustration ---------- */

            .beacon-hero-visual {
                position: absolute;
                right: -40px;
                bottom: -30px;

                width: 55%;
                height: 55%;

                pointer-events: none;
                opacity: 0.9;
            }

            .beacon-orbit {
                position: absolute;
                right: 4%;
                bottom: 7%;

                width: 430px;
                height: 170px;

                border: 1px solid rgba(226, 170, 47, 0.22);
                border-radius: 50%;

                transform: rotate(-18deg);
            }

            .beacon-orbit::before {
                content: "";

                position: absolute;
                inset: 28px -15px;

                border: 1px solid rgba(226, 170, 47, 0.10);
                border-radius: 50%;
            }

            .beacon-planet {
                position: absolute;
                right: 18%;
                bottom: 6%;

                width: 180px;
                height: 180px;

                border-radius: 50%;

                background:
                        radial-gradient(
                                circle at 35% 30%,
                                #343942,
                                #171b21 55%,
                                #080a0d 100%
                        );

                border: 1px solid #343a43;

                box-shadow:
                        0 0 80px rgba(226, 170, 47, 0.08);
            }

            .beacon-planet::after {
                content: "</>";

                position: absolute;
                left: 50%;
                top: 50%;

                transform: translate(-50%, -50%);

                font-family: monospace;
                font-size: 30px;

                color: rgba(226, 170, 47, 0.35);
            }

            .beacon-signal {
                position: absolute;
                right: 37%;
                bottom: 47%;

                width: 8px;
                height: 8px;

                border-radius: 50%;

                background: #e2aa2f;

                box-shadow:
                        0 0 0 7px rgba(226, 170, 47, 0.07),
                        0 0 22px rgba(226, 170, 47, 0.45);
            }

            /* ---------- Bottom Statement ---------- */

            .beacon-bottom-line {
                position: relative;
                z-index: 2;

                display: flex;
                align-items: center;
                gap: 12px;

                font-size: 11px;
                letter-spacing: 2.5px;
                text-transform: uppercase;

                color: #676f79;
            }

            .beacon-bottom-line::before {
                content: "";

                width: 28px;
                height: 2px;

                background: #e2aa2f;
            }

            /* ---------- Right Login Area ---------- */

            .beacon-login-panel {
                width: 48%;
                min-width: 0;
                height: 100vh;

                display: flex;
                align-items: center;
                justify-content: center;

                padding: 50px;

                background: #090b0f;
            }

            /* ---------- Top Right ---------- */

            .beacon-register {
                display: flex;
                justify-content: flex-end;
                align-items: center;
                gap: 10px;

                margin-bottom: 42px;

                font-size: 13px;
                color: #777f89;
            }

            .beacon-register a {
                color: #e2aa2f;
                text-decoration: none;
                font-weight: 650;
            }

            /* ---------- Login Card ---------- */

            .beacon-login-card {
                padding: 42px;

                background: #0d1015;

                border: 1px solid #242a32;
                border-radius: 18px;

                box-shadow:
                        0 25px 80px rgba(0, 0, 0, 0.35);
            }

            .beacon-login-eyebrow {
                margin-bottom: 12px;

                font-size: 11px;
                font-weight: 700;
                letter-spacing: 3px;
                text-transform: uppercase;

                color: #e2aa2f;
            }

            .beacon-login-title {
                margin: 0;

                font-size: 34px;
                line-height: 1.1;
                letter-spacing: -1.4px;

                color: #f5f5f5;
            }

            .beacon-login-subtitle {
                margin: 12px 0 32px;

                font-size: 14px;
                line-height: 1.6;

                color: #7e8792;
            }

            /* ---------- Form ---------- */

            #kc-form-login {
                width: 100%;
            }

            .beacon-form-group {
                margin-bottom: 22px;
            }

            .beacon-form-label {
                display: block;

                margin-bottom: 9px;

                font-size: 13px;
                font-weight: 600;

                color: #d9dce0;
            }

            .beacon-input-wrapper {
                position: relative;
            }

            .beacon-input-icon {
                position: absolute;
                left: 15px;
                top: 50%;

                transform: translateY(-50%);

                color: #68717c;

                font-size: 15px;

                pointer-events: none;
            }

            .beacon-input {
                width: 100%;
                height: 52px;

                padding: 0 16px 0 45px;

                border: 1px solid #292f37;
                border-radius: 10px;

                outline: none;

                background: #090c10;

                color: #f1f1f1;

                font-size: 14px;

                transition:
                        border-color 0.18s ease,
                        box-shadow 0.18s ease,
                        background 0.18s ease;
            }

            .beacon-input::placeholder {
                color: #555d67;
            }

            .beacon-input:hover {
                border-color: #383f48;
            }

            .beacon-input:focus {
                border-color: #d49d27;

                background: #0b0e13;

                box-shadow:
                        0 0 0 3px rgba(226, 170, 47, 0.08);
            }

            /* ---------- Submit ---------- */

            .beacon-submit {
                width: 100%;
                height: 53px;

                margin-top: 4px;

                border: 0;
                border-radius: 10px;

                background: #e2aa2f;
                color: #111111;

                font-size: 14px;
                font-weight: 750;

                cursor: pointer;

                transition:
                        transform 0.15s ease,
                        background 0.15s ease,
                        box-shadow 0.15s ease;
            }

            .beacon-submit:hover {
                background: #f0bd48;

                box-shadow:
                        0 10px 30px rgba(226, 170, 47, 0.14);

                transform: translateY(-1px);
            }

            .beacon-submit:active {
                transform: translateY(0);
            }

            /* ---------- Keycloak Messages ---------- */

            #kc-feedback {
                margin-bottom: 18px;
            }

            .alert {
                border-radius: 9px;
                padding: 12px 14px;

                font-size: 13px;
            }

            .alert-error {
                background: #241316;
                border: 1px solid #5b252c;
                color: #ff9da6;
            }

            /* ---------- Responsive ---------- */

            @media (max-width: 900px) {

                html,
                body {
                    overflow-x: hidden;
                }

                .beacon-login-page {
                    display: flex;
                    flex-direction: column;
                    min-height: 100vh;
                }

                .beacon-brand-panel {
                    width: 100%;
                    height: auto;
                    min-height: 390px;

                    padding: 30px;
                    border-right: 0;
                    border-bottom: 1px solid #1d2128;
                }

                .beacon-login-panel {
                    width: 100%;
                    height: auto;
                    min-height: auto;

                    padding: 45px 25px 60px;
                }

                .beacon-brand-content {
                    padding-top: 50px;
                    margin: 0;
                }

                .beacon-brand-title {
                    font-size: 46px;
                }

                .beacon-brand-description {
                    font-size: 14px;
                }

                .beacon-features {
                    display: none;
                }

                .beacon-hero-visual {
                    opacity: 0.35;
                }

                .beacon-register {
                    margin-bottom: 25px;
                }
            }


            @media (max-width: 500px) {

                .beacon-brand-panel {
                    min-height: 300px;
                    padding: 25px 22px;
                }

                .beacon-brand-title {
                    font-size: 38px;
                    letter-spacing: -1.8px;
                }

                .beacon-login-panel {
                    padding: 30px 16px 45px;
                }

                .beacon-login-card {
                    padding: 28px 22px;
                    border-radius: 14px;
                }

                .beacon-login-title {
                    font-size: 28px;
                }
            }
        </style>


        <div class="beacon-login-page">

            <!-- =====================================================
                 LEFT: BEACON BRANDING
                 ===================================================== -->

            <section class="beacon-brand-panel">

                <div class="beacon-stars"></div>

                <!-- Logo -->

                <div class="beacon-logo">

                    <img
                            src="${url.resourcesPath}/img/beacon_logo.svg"
                            alt="Beacon"
                    />

                </div>


                <!-- Brand Content -->

                <div class="beacon-brand-content">

                    <div class="beacon-eyebrow">
                        Practice • Compete • Grow
                    </div>

                    <h1 class="beacon-brand-title">
                        Welcome<br/>
                        <span>Back,</span><br/>
                        Coder.
                    </h1>

                    <p class="beacon-brand-description">
                        Continue your coding journey. Solve problems,
                        sharpen your thinking, and build better solutions
                        with Beacon.
                    </p>


                    <div class="beacon-features">

                        <div class="beacon-feature">

                            <div class="beacon-feature-icon">
                                &lt;/&gt;
                            </div>

                            <div class="beacon-feature-text">
                                <span class="beacon-feature-title">
                                    Curated Problems
                                </span>

                                <span class="beacon-feature-description">
                                    Practice DSA from fundamentals to advanced.
                                </span>
                            </div>

                        </div>


                        <div class="beacon-feature">

                            <div class="beacon-feature-icon">
                                ◈
                            </div>

                            <div class="beacon-feature-text">
                                <span class="beacon-feature-title">
                                    Build Your Skills
                                </span>

                                <span class="beacon-feature-description">
                                    Learn through consistent problem solving.
                                </span>
                            </div>

                        </div>


                        <div class="beacon-feature">

                            <div class="beacon-feature-icon">
                                ◎
                            </div>

                            <div class="beacon-feature-text">
                                <span class="beacon-feature-title">
                                    Compete & Grow
                                </span>

                                <span class="beacon-feature-description">
                                    Play, compete and learn with other developers.
                                </span>
                            </div>

                        </div>

                    </div>

                </div>


                <!-- Decorative visual -->

                <div class="beacon-hero-visual">

                    <div class="beacon-orbit"></div>

                    <div class="beacon-planet"></div>

                    <div class="beacon-signal"></div>

                </div>


                <div class="beacon-bottom-line">
                    Good Coders · Build Better Tomorrows
                </div>

            </section>


            <!-- =====================================================
                 RIGHT: KEYCLOAK LOGIN
                 ===================================================== -->

            <section class="beacon-login-panel">

                <div class="beacon-login-wrapper">


                    <!-- Create Account -->

                    <div class="beacon-register">
                        <span>New to Beacon?</span>

                        <!--
                            Keep this link only if your Keycloak
                            registration is enabled.
                        -->
                        <#if realm.registrationAllowed>
                            <a href="${url.registrationUrl}">
                                Create Account →
                            </a>
                        </#if>
                    </div>


                    <!-- Login Card -->

                    <div class="beacon-login-card">

                        <div class="beacon-login-eyebrow">
                            Welcome Back
                        </div>

                        <h2 class="beacon-login-title">
                            Sign in to Beacon
                        </h2>

                        <p class="beacon-login-subtitle">
                            Access your problems, progress and coding journey.
                        </p>


                        <div id="kc-form">

                            <div id="kc-form-wrapper">

                                <form
                                        id="kc-form-login"
                                        onsubmit="login.disabled = true; return true;"
                                        action="${url.loginAction}"
                                        method="post"
                                >


                                    <!-- Username / Email -->

                                    <div class="beacon-form-group">

                                        <label
                                                for="username"
                                                class="beacon-form-label"
                                        >
                                            Email
                                        </label>

                                        <div class="beacon-input-wrapper">

                                            <span class="beacon-input-icon">
                                                @
                                            </span>

                                            <input
                                                    id="username"
                                                    name="username"
                                                    type="text"
                                                    value="${(login.username!'')}"
                                                    autofocus
                                                    autocomplete="username"
                                                    class="beacon-input"
                                                    placeholder="you@example.com"
                                            />

                                        </div>

                                    </div>


                                    <!-- Password -->

                                    <div class="beacon-form-group">

                                        <label
                                                for="password"
                                                class="beacon-form-label"
                                        >
                                            Password
                                        </label>

                                        <div class="beacon-input-wrapper">

                                            <span class="beacon-input-icon">
                                                •
                                            </span>

                                            <input
                                                    id="password"
                                                    name="password"
                                                    type="password"
                                                    autocomplete="current-password"
                                                    class="beacon-input"
                                                    placeholder="Enter your password"
                                            />

                                        </div>

                                    </div>

                                    <#if recaptchaRequired?? && (recaptchaVisible!false)>
                                        <div class="beacon-form-group">

                                            <div class="g-recaptcha"
                                                 data-size="compact"
                                                 data-sitekey="${recaptchaSiteKey}"
                                                 data-action="${recaptchaAction}">
                                            </div>

                                        </div>
                                    </#if>


                                    <!-- Submit -->

                                    <div class="form-actions">

                                        <input
                                                class="beacon-submit"
                                                name="login"
                                                id="kc-login"
                                                type="submit"
                                                value="Sign In →"
                                        />

                                    </div>


                                </form>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

        </div>

    </#if>


</@layout.registrationLayout>