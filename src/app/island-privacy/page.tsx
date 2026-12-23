import Link from "next/link";
import { Metadata } from "next";
import "@/styles/airsync/privacy.css";

export const metadata: Metadata = {
  title: "Island Privacy Policy - sameerasw.com",
  description:
    "Privacy policy for Island: live activities around your front camera on Android, processed on your device with no accounts, ads or analytics.",
};

export default function IslandPrivacy() {
  return (
    <>
      <nav id="nav">
        <ul>
          <li>
            <Link href="/" aria-label="home page">
              <span className="material-symbols-rounded"> home </span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="container airsync-privacy article-body">
        <section id="intro">
          <div className="heading">
            <div className="container-mini content">
              <h1 id="title">
                <strong>Island</strong> Privacy Policy
              </h1>
              <p className="article-text">
                <strong>Island</strong> is an Android app that shows music, calls,
                timers, messages and device status around your front camera.
                Everything it reads is processed on your phone.
                <br />
                <strong>Effective date</strong>: December 23, 2026
              </p>
            </div>
          </div>
        </section>

        <div className="article-text">
          <hr />

          <h2>On-Device &amp; Private</h2>
          <div className="note">
            <p>
              <strong>Important:</strong> The developer does not receive any of
              your data, and Island does not share it with third parties. If you
              connect Island to the Essentials app, the two exchange some
              information on your phone, as described below.
            </p>
          </div>

          <ul>
            <li>
              <strong>No tracking</strong>: Island has no analytics, crash
              reporting or advertising.
            </li>
            <li>
              <strong>No account</strong>: There is no login or sign-up.
            </li>
            <li>
              <strong>Local storage only</strong>: Your settings are stored on
              your phone.
            </li>
          </ul>

          <hr />

          <h2>Accessibility Service</h2>
          <p>
            Island uses the Android AccessibilityService API to draw over the
            status bar. It also uses it to:
          </p>
          <ul>
            <li>
              See which app is open, and when the screen is fullscreen or the
              notification shade, volume panel or a chat bubble is open, so the
              island can move or hide.
            </li>
            <li>
              Read the status bar to find where its icons and clock are, only if
              you choose to fit Island around them.
            </li>
            <li>
              Open the notification shade when you use an island control for it.
            </li>
          </ul>
          <p>
            It does not read what you type or tap, and it does not take
            screenshots. Nothing accessed through this service is collected or
            shared.
          </p>

          <hr />

          <h2>Notification Access</h2>
          <p>
            Island reads your notifications to show messages, one-time codes,
            media, calls, timers, progress and navigation. It runs the actions
            you tap on them, and it can dismiss or snooze them when you or your
            settings ask it to. Notifications are not saved as a history.
          </p>

          <hr />

          <h2>Permissions Explanation</h2>
          <p>
            Island only asks for an optional permission when you turn on
            something that needs it:
          </p>

          <table>
            <thead>
              <tr>
                <th>Permission</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>READ_CALENDAR</code>
                </td>
                <td>Optional. Shows your upcoming events.</td>
              </tr>
              <tr>
                <td>
                  <code>BLUETOOTH_CONNECT</code>
                </td>
                <td>
                  Optional. Shows connected Bluetooth devices and their battery
                  levels.
                </td>
              </tr>
              <tr>
                <td>
                  <code>ACCESS_LOCAL_NETWORK</code>, <code>INTERNET</code>
                </td>
                <td>
                  Optional features. Reads the status of a Starlink dish on your
                  own network, and downloads a shared config when you open one.
                </td>
              </tr>
              <tr>
                <td>
                  <code>ACCESS_NETWORK_STATE</code>,{" "}
                  <code>ACCESS_WIFI_STATE</code>
                </td>
                <td>Shows network changes.</td>
              </tr>
              <tr>
                <td>
                  <code>WRITE_SETTINGS</code>
                </td>
                <td>
                  Optional. Changes the brightness when you slide on the island.
                </td>
              </tr>
              <tr>
                <td>
                  <code>ACCESS_NOTIFICATION_POLICY</code>
                </td>
                <td>
                  Optional. Switches between sound, vibrate and silent.
                </td>
              </tr>
              <tr>
                <td>
                  <code>VIBRATE</code>
                </td>
                <td>Provides haptic feedback.</td>
              </tr>
            </tbody>
          </table>

          <p>
            Island also sees which apps you can launch, for app search, app icons
            and choosing apps in settings. This list stays on your phone.
          </p>

          <hr />

          <h2>Connecting to Essentials</h2>
          <p>
            Essentials is a separate app by the same developer. Connecting it is
            optional, and nothing is exchanged until you approve Island in
            Essentials. After that, on your phone only:
          </p>
          <ul>
            <li>
              <strong>Island tells Essentials</strong> whether the island is on,
              can be dismissed or is dismissed, and which status bar icons or
              notification banners to hide. It also sends the brightness and
              sound mode you choose, and the name of an app when app search
              checks, unfreezes or bubbles it. With Duo, it sends whether Duo is
              on, which gesture you made, and where the ring is if adaptive
              contrast is on.
            </li>
            <li>
              <strong>Essentials tells Island</strong> about Bluetooth device
              names, addresses and battery levels, the active mode, hotspot use,
              the VPN app, the charging limit, your long press and Duo
              actions, and your island settings if you import them. With
              adaptive contrast on, Essentials measures how bright the screen
              behind the ring is, and tells Island only whether it is light or
              dark.
            </li>
          </ul>
          <p>
            Island does not send Essentials your notifications, calendar events
            or anything read through the accessibility service. You can
            disconnect Island at any time in the island settings in Essentials.
          </p>

          <hr />

          <h2>Other Apps on Your Island</h2>
          <p>
            Apps that support Island, such as Overcast and AirSync, can show
            their own content on it. This is optional, and nothing happens until
            you allow an app in Island. Island then sends that app only how to
            draw its content: the island&apos;s size, layout and accent colour,
            the screen density and font size, whether power saving is on, and
            your taps on that app&apos;s own content.
          </p>
          <p>
            It does not send your notifications, calendar events or settings.
            You can turn an app off at any time. What the app itself does is
            covered by its own privacy policy. If you also allow Essentials
            here, it shows Conscious gate, Caffeinate and your trips the same
            way.
          </p>

          <hr />

          <h2>Network Use</h2>
          <p>
            Island only makes its own network requests in two cases, and only when
            you choose to:
          </p>
          <ul>
            <li>
              <strong>Starlink:</strong> to a dish on your local network, when you
              turn that feature on.
            </li>
            <li>
              <strong>Configs from the website:</strong> when you open a shared
              config in Island, it downloads that file from sameerasw.com. As with
              any website, the server receives your IP address. None of your
              settings are sent.
            </li>
          </ul>
          <p>
            Links you tap open in another app, which has its own privacy policy.
          </p>

          <hr />

          <h2>Data Retention &amp; Deletion</h2>
          <p>
            Your settings can include the apps and calendars you selected,
            calendar events you hid and recently used apps. If Android backup is
            on, your backup provider may also back them up. You can export your
            settings to a file you choose.
          </p>
          <p>
            Clearing the app data or uninstalling Island removes everything it
            stored on your phone. The developer holds no data about you to
            request or delete.
          </p>

          <hr />

          <h2>Children</h2>
          <p>
            Island is not directed at children, and does not knowingly collect
            data from anyone.
          </p>

          <hr />

          <h2>Changes</h2>
          <p>
            Changes to this policy are published on this page with a new
            effective date.
          </p>

          <hr />

          <h2>Contact</h2>
          <p>
            If you have questions about Island or this Privacy Policy:
          </p>
          <p>
            <strong>
              <a href="mailto:mail@sameerasw.com">mail@sameerasw.com</a>
            </strong>
            <br />
            <a
              href="https://github.com/sameerasw/Island"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Repository
            </a>{" "}
            |{" "}
            <a
              href="https://www.sameerasw.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Website
            </a>
          </p>

          <div style={{ marginTop: "3rem", textAlign: "center" }}>
            <Link href="/" className="button">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
