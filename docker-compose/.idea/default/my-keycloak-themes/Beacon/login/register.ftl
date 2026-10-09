<#import "template.ftl" as layout>

<@layout.registrationLayout
displayMessage=!messagesPerField.existsError(
'firstName',
'lastName',
'email',
'username',
'password',
'password-confirm'
);
section
>


    <#if section = "header">

    <#elseif section = "form">

        <style>

            /* =========================================================
               KEYCLOAK RESET
               ========================================================= */

            html,
            body {
                width: 100% !important;
                min-height: 100% !important;
                margin: 0 !important;
                padding: 0 !important;

                background: #07090d !important;
                color: #f5f5f5 !important;
            }

            * {
                box-sizing: border-box;
            }

            body {
                overflow-x: hidden;

                font-family:
                        Inter,
                        -apple-system,
                        BlinkMacSystemFont,
                        "Segoe UI",
                        sans-serif;
            }

            .login-pf-page {
                width: 100% !important;
                min-height: 100vh !important;

                margin: 0 !important;
                padding: 0 !important;

                background: #07090d !important;
            }

            .login-pf-page-header,
            #kc-header,
            #kc-header-wrapper {
                display: none !important;
            }

            .card-pf {
                width: 100% !important;
                max-width: none !important;

                margin: 0 !important;
                padding: 0 !important;

                border: 0 !important;
                border-radius: 0 !important;

                background: transparent !important;
                box-shadow: none !important;
            }

            #kc-content,
            #kc-content-wrapper {
                width: 100% !important;
                max-width: none !important;

                margin: 0 !important;
                padding: 0 !important;
            }

            .login-pf .container,
            .login-pf-page .container {
                width: 100% !important;
                max-width: none !important;

                margin: 0 !important;
                padding: 0 !important;
            }


            /* =========================================================
               MAIN PAGE
               ========================================================= */

            .beacon-register-page {
                width: 100%;
                min-height: 100vh;

                display: flex;

                background: #07090d;

                overflow: hidden;
            }


            /* =========================================================
               LEFT BRAND PANEL
               ========================================================= */

            .beacon-brand-panel {
                position: relative;

                width: 52%;
                min-height: 100vh;

                padding: 42px 58px;

                display: flex;
                flex-direction: column;
                justify-content: space-between;

                overflow: hidden;

                background: #080b10;

                border-right: 1px solid #1d2128;
            }


            /* =========================================================
               DECORATIVE STARS
               ========================================================= */

            .beacon-stars {
                position: absolute;
                inset: 0;

                pointer-events: none;

                opacity: 0.55;

                background-image:
                        radial-gradient(
                                circle at 12% 18%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 28% 37%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 44% 14%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 67% 23%,
                                #d9a227 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 83% 16%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 72% 48%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 20% 76%,
                                #ffffff 0 1px,
                                transparent 1.5px
                        ),
                        radial-gradient(
                                circle at 91% 73%,
                                #d9a227 0 1px,
                                transparent 1.5px
                        );
            }


            /* =========================================================
               LOGO
               ========================================================= */

            .beacon-logo {
                position: relative;
                z-index: 5;

                display: flex;
                align-items: center;

                width: fit-content;
            }

            .beacon-logo img {
                display: block;

                width: 145px;
                height: auto;

                object-fit: contain;
            }

            .beacon-logo-mark {
                width: 34px;
                height: 34px;

                display: flex;
                align-items: center;
                justify-content: center;

                color: #e2aa2f;

                font-size: 27px;
            }


            /* =========================================================
               LEFT CONTENT
               ========================================================= */

            .beacon-brand-content {
                position: relative;
                z-index: 2;

                max-width: 610px;

                margin-top: auto;
                margin-bottom: auto;

                padding-top: 50px;
            }

            .beacon-eyebrow {
                margin-bottom: 22px;

                color: #8b929c;

                font-size: 11px;
                font-weight: 700;

                letter-spacing: 4px;

                text-transform: uppercase;
            }

            .beacon-brand-title {
                margin: 0;

                color: #f7f7f7;

                font-size: clamp(46px, 5vw, 76px);

                line-height: 0.98;

                letter-spacing: -3px;

                font-weight: 750;
            }

            .beacon-brand-title span {
                color: #e2aa2f;
            }

            .beacon-brand-description {
                max-width: 510px;

                margin-top: 28px;

                color: #949ba5;

                font-size: 16px;

                line-height: 1.7;
            }


            /* =========================================================
               FEATURES
               ========================================================= */

            .beacon-features {
                margin-top: 38px;

                display: flex;
                flex-direction: column;

                gap: 17px;
            }

            .beacon-feature {
                display: flex;
                align-items: center;

                gap: 14px;
            }

            .beacon-feature-icon {
                width: 40px;
                height: 40px;

                flex-shrink: 0;

                display: flex;
                align-items: center;
                justify-content: center;

                border: 1px solid #292e36;

                border-radius: 10px;

                background: #0d1117;

                color: #e2aa2f;

                font-size: 16px;
            }

            .beacon-feature-text {
                display: flex;
                flex-direction: column;

                gap: 3px;
            }

            .beacon-feature-title {
                color: #e3e5e8;

                font-size: 13px;
                font-weight: 650;
            }

            .beacon-feature-description {
                color: #6f7883;

                font-size: 12px;
            }


            /* =========================================================
               DECORATIVE CODE PLANET
               ========================================================= */

            .beacon-visual {
                position: absolute;

                right: 20px;
                bottom: 45px;

                width: 300px;
                height: 230px;

                pointer-events: none;

                opacity: 0.75;
            }

            .beacon-orbit {
                position: absolute;

                right: 0;
                bottom: 40px;

                width: 290px;
                height: 105px;

                border: 1px solid rgba(226,170,47,0.20);

                border-radius: 50%;

                transform: rotate(-18deg);
            }

            .beacon-orbit-inner {
                position: absolute;

                right: 15px;
                bottom: 50px;

                width: 260px;
                height: 85px;

                border: 1px solid rgba(226,170,47,0.09);

                border-radius: 50%;

                transform: rotate(-18deg);
            }

            .beacon-planet {
                position: absolute;

                right: 65px;
                bottom: 30px;

                width: 115px;
                height: 115px;

                border-radius: 50%;

                background:
                        radial-gradient(
                                circle at 35% 30%,
                                #363c44,
                                #171b21 55%,
                                #080a0d 100%
                        );

                border: 1px solid #343a43;

                box-shadow:
                        0 0 60px rgba(226,170,47,0.08);
            }

            .beacon-planet::after {
                content: "</>";

                position: absolute;

                left: 50%;
                top: 50%;

                transform: translate(-50%, -50%);

                font-family: monospace;

                font-size: 24px;

                color: rgba(226,170,47,0.35);
            }

            .beacon-signal {
                position: absolute;

                right: 180px;
                bottom: 160px;

                width: 7px;
                height: 7px;

                border-radius: 50%;

                background: #e2aa2f;

                box-shadow:
                        0 0 0 7px rgba(226,170,47,0.06),
                        0 0 20px rgba(226,170,47,0.4);
            }


            /* =========================================================
               FOOTER
               ========================================================= */

            .beacon-bottom-line {
                position: relative;
                z-index: 2;

                display: flex;
                align-items: center;

                gap: 12px;

                color: #676f79;

                font-size: 10px;

                letter-spacing: 2.3px;

                text-transform: uppercase;
            }

            .beacon-bottom-line::before {
                content: "";

                width: 28px;
                height: 2px;

                background: #e2aa2f;
            }


            /* =========================================================
               RIGHT PANEL
               ========================================================= */

            .beacon-register-panel {
                width: 48%;
                min-height: 100vh;

                display: flex;
                align-items: center;
                justify-content: center;

                padding: 45px 50px;

                background: #090b0f;

                overflow-y: auto;
            }

            .beacon-register-wrapper {
                width: 100%;
                max-width: 500px;

                margin: auto 0;
            }


            /* =========================================================
               SIGN IN LINK
               ========================================================= */

            .beacon-existing-account {
                display: flex;

                justify-content: flex-end;
                align-items: center;

                gap: 9px;

                margin-bottom: 25px;

                color: #777f89;

                font-size: 13px;
            }

            .beacon-existing-account a {
                color: #e2aa2f;

                text-decoration: none;

                font-weight: 650;
            }

            .beacon-existing-account a:hover {
                color: #f0bd48;
            }


            /* =========================================================
               REGISTER CARD
               ========================================================= */

            .beacon-register-card {
                padding: 38px 40px;

                background: #0d1015;

                border: 1px solid #242a32;

                border-radius: 18px;

                box-shadow:
                        0 25px 80px rgba(0,0,0,0.35);
            }

            .beacon-form-eyebrow {
                margin-bottom: 10px;

                color: #e2aa2f;

                font-size: 11px;
                font-weight: 700;

                letter-spacing: 3px;

                text-transform: uppercase;
            }

            .beacon-form-title {
                margin: 0;

                color: #f5f5f5;

                font-size: 32px;

                line-height: 1.1;

                letter-spacing: -1.4px;
            }

            .beacon-form-description {
                margin: 11px 0 28px;

                color: #7e8792;

                font-size: 13px;

                line-height: 1.6;
            }


            /* =========================================================
               FORM
               ========================================================= */

            #kc-register-form {
                width: 100%;
            }


            /* =========================================================
               FIELD
               ========================================================= */

            .beacon-field {
                margin-bottom: 18px;
            }

            .beacon-field-row {
                display: flex;

                gap: 14px;

                margin-bottom: 18px;
            }

            .beacon-field-row .beacon-field {
                flex: 1;

                margin-bottom: 0;
            }

            .beacon-field label {
                display: block;

                margin-bottom: 8px;

                color: #d7dade;

                font-size: 12px;

                font-weight: 600;
            }

            .beacon-input {
                width: 100%;

                height: 49px;

                padding: 0 14px;

                border: 1px solid #292f37;

                border-radius: 9px;

                outline: none;

                background: #090c10;

                color: #f1f1f1;

                font-size: 13px;

                transition:
                        border-color 0.18s ease,
                        background 0.18s ease,
                        box-shadow 0.18s ease;
            }

            .beacon-input::placeholder {
                color: #515963;
            }

            .beacon-input:hover {
                border-color: #3a424c;
            }

            .beacon-input:focus {
                border-color: #d49d27;

                background: #0b0e13;

                box-shadow:
                        0 0 0 3px rgba(226,170,47,0.08);
            }


            /* =========================================================
               REGISTER BUTTON
               ========================================================= */

            .beacon-submit {
                width: 100%;

                height: 51px;

                margin-top: 7px;

                border: 0;

                border-radius: 10px;

                background: #e2aa2f;

                color: #111;

                font-size: 13px;

                font-weight: 750;

                cursor: pointer;

                transition:
                        background 0.15s ease,
                        transform 0.15s ease,
                        box-shadow 0.15s ease;
            }

            .beacon-submit:hover {
                background: #f0bd48;

                box-shadow:
                        0 10px 30px rgba(226,170,47,0.14);

                transform: translateY(-1px);
            }

            .beacon-submit:active {
                transform: translateY(0);
            }


            /* =========================================================
               BACK TO LOGIN
               ========================================================= */

            .beacon-back-login {
                margin-top: 18px;

                text-align: center;
            }

            .beacon-back-login a {
                color: #777f89;

                font-size: 12px;

                text-decoration: none;
            }

            .beacon-back-login a:hover {
                color: #e2aa2f;
            }


            /* =========================================================
               ERROR MESSAGES
               ========================================================= */

            .alert {
                margin-bottom: 18px;

                padding: 12px 14px;

                border-radius: 9px;

                font-size: 12px;
            }

            .alert-error {
                border: 1px solid #57272e;

                background: #211215;

                color: #ff9ca5;
            }


            /* =========================================================
               RESPONSIVE
               ========================================================= */

            @media (max-width: 1000px) {

                .beacon-register-page {
                    flex-direction: column;
                }

                .beacon-brand-panel {
                    width: 100%;

                    min-height: 390px;

                    padding: 30px;

                    border-right: 0;

                    border-bottom: 1px solid #1d2128;
                }

                .beacon-register-panel {
                    width: 100%;

                    min-height: auto;

                    padding: 45px 25px 60px;
                }

                .beacon-brand-content {
                    padding-top: 50px;

                    margin: 0;
                }

                .beacon-brand-title {
                    font-size: 48px;
                }

                .beacon-features {
                    display: none;
                }

                .beacon-visual {
                    opacity: 0.3;
                }
            }


            @media (max-width: 600px) {

                .beacon-brand-panel {
                    min-height: 310px;

                    padding: 25px 22px;
                }

                .beacon-brand-title {
                    font-size: 39px;

                    letter-spacing: -2px;
                }

                .beacon-brand-description {
                    font-size: 13px;
                }

                .beacon-visual {
                    display: none;
                }

                .beacon-register-panel {
                    padding: 30px 16px 45px;
                }

                .beacon-register-card {
                    padding: 28px 22px;

                    border-radius: 14px;
                }

                .beacon-form-title {
                    font-size: 28px;
                }

                .beacon-existing-account {
                    justify-content: center;
                }

                .beacon-field-row {
                    flex-direction: column;

                    gap: 18px;
                }

            }

        </style>


        <!-- =========================================================
             BEACON REGISTRATION PAGE
             ========================================================= -->

        <div class="beacon-register-page">


            <!-- =====================================================
                 LEFT SIDE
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


                <!-- Content -->

                <div class="beacon-brand-content">

                    <div class="beacon-eyebrow">
                        Practice • Learn • Grow
                    </div>

                    <h1 class="beacon-brand-title">

                        Start Your<br/>

                        <span>Coding</span><br/>

                        Journey.

                    </h1>

                    <p class="beacon-brand-description">

                        Create your Beacon account and start solving problems,
                        sharpening your thinking, and building better solutions.

                    </p>


                    <div class="beacon-features">


                        <div class="beacon-feature">

                            <div class="beacon-feature-icon">
                                &lt;/&gt;
                            </div>

                            <div class="beacon-feature-text">

                        <span class="beacon-feature-title">
                            Practice DSA
                        </span>

                                <span class="beacon-feature-description">
                            Solve problems from fundamentals to advanced.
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
                            Learn & Grow
                        </span>

                                <span class="beacon-feature-description">
                            Track your progress as you improve.
                        </span>

                            </div>

                        </div>


                    </div>

                </div>


                <!-- Decorative visual -->

                <div class="beacon-visual">

                    <div class="beacon-orbit"></div>

                    <div class="beacon-orbit-inner"></div>

                    <div class="beacon-planet"></div>

                    <div class="beacon-signal"></div>

                </div>


                <!-- Footer -->

                <div class="beacon-bottom-line">
                    Good Coders · Build Better Tomorrows
                </div>

            </section>


            <!-- =====================================================
                 RIGHT SIDE
                 ===================================================== -->

            <section class="beacon-register-panel">

                <div class="beacon-register-wrapper">


                    <!-- Already have account -->

                    <div class="beacon-existing-account">

                <span>
                    Already have an account?
                </span>

                        <a href="${url.loginUrl}">
                            Sign In →
                        </a>

                    </div>


                    <!-- Register Card -->

                    <div class="beacon-register-card">


                        <div class="beacon-form-eyebrow">
                            Join Beacon
                        </div>

                        <h2 class="beacon-form-title">
                            Create your account
                        </h2>

                        <p class="beacon-form-description">
                            Set up your account and start your coding journey.
                        </p>


                        <!-- =================================================
                             EXISTING KEYCLOAK FUNCTIONALITY
                             ================================================= -->

                        <form
                                id="kc-register-form"
                                action="${url.registrationAction}"
                                method="post"
                        >


                            <!-- First / Last Name -->

                            <div class="beacon-field-row">

                                <div class="beacon-field">

                                    <label for="firstName">
                                        First Name
                                    </label>

                                    <input
                                            type="text"
                                            id="firstName"
                                            name="firstName"
                                            value="${(register.formData.firstName!'')}"
                                            class="beacon-input"
                                    />

                                </div>


                                <div class="beacon-field">

                                    <label for="lastName">
                                        Last Name
                                    </label>

                                    <input
                                            type="text"
                                            id="lastName"
                                            name="lastName"
                                            value="${(register.formData.lastName!'')}"
                                            class="beacon-input"
                                    />

                                </div>

                            </div>


                            <!-- Email -->

                            <div class="beacon-field">

                                <label for="email">
                                    Email Address
                                </label>

                                <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value="${(register.formData.email!'')}"
                                        class="beacon-input"
                                        placeholder="you@example.com"
                                />

                            </div>


                            <!-- Phone -->

                            <div class="beacon-field">

                                <label for="user.attributes.phoneNumber">
                                    Phone Number
                                </label>

                                <input
                                        type="tel"
                                        id="user.attributes.phoneNumber"
                                        name="user.attributes.phoneNumber"
                                        value="${(register.formData['user.attributes.phoneNumber']!'')}"
                                        class="beacon-input"
                                        placeholder="+91..."
                                />

                            </div>


                            <!-- Password -->

                            <div class="beacon-field">

                                <label for="password">
                                    Password
                                </label>

                                <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        class="beacon-input"
                                        placeholder="Create a password"
                                />

                            </div>


                            <!-- Confirm Password -->

                            <div class="beacon-field">

                                <label for="password-confirm">
                                    Confirm Password
                                </label>

                                <input
                                        type="password"
                                        id="password-confirm"
                                        name="password-confirm"
                                        class="beacon-input"
                                        placeholder="Confirm your password"
                                />

                            </div>

                            <#if recaptchaRequired??>
                                <div class="form-group">
                                    <div class="col-md-15 col-md-offset-2">
                                        <!-- This div is used by reCAPTCHA v2 / v3 -->
                                        <div class="g-recaptcha"
                                             data-sitekey="${recaptchaSiteKey}"
                                             data-size="normal"
                                             data-theme="dark">
                                        </div>
                                    </div>
                                </div>
                            </#if>


                            <!-- Submit -->

                            <input
                                    type="submit"
                                    value="Create Account →"
                                    class="beacon-submit"
                            />


                            <!-- Back to login -->

                            <div class="beacon-back-login">

                                <a href="${url.loginUrl}">
                                    ← Back to Login
                                </a>

                            </div>


                        </form>

                    </div>

                </div>

            </section>

        </div>

    </#if>


</@layout.registrationLayout>