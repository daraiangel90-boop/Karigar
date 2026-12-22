import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className="space-y-4 rounded-xl bg-white p-5 text-sm shadow-sm">
      <h1 className="text-xl font-bold">Privacy Policy</h1>
      <p className="text-gray-500">Last updated: December 2026</p>

      <section>
        <h2 className="font-bold">Who we are</h2>
        <p>
          Karigar is an app that helps people in Kathmandu find local plumbers, electricians and
          mechanics. Contact: <b>daraiangel90@gmail.com</b>.
        </p>
      </section>

      <section>
        <h2 className="font-bold">What we collect</h2>
        <ul className="list-disc pl-5">
          <li>Account details: name, mobile number, email and password (stored in protected form by our authentication provider).</li>
          <li>Provider listing: service, area, years of experience and description.</li>
          <li>Reviews: rating, comment and the reviewer&apos;s first name.</li>
          <li>Payment requests: payment method and transaction ID, used to confirm an upgrade.</li>
          <li>Provider photo (optional), shown publicly after approval.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-bold">What is public</h2>
        <p>
          An approved provider listing, including the provider&apos;s name, area, description and
          mobile number, is visible to everyone so customers can call. Reviews show the
          reviewer&apos;s first name, rating and comment. Customers&apos; email and mobile numbers
          are not shown to others.
        </p>
      </section>

      <section>
        <h2 className="font-bold">How we use data</h2>
        <p>
          To run the app, show provider listings, confirm payments for upgrades, and review
          reported content. We do not sell personal data.
        </p>
      </section>

            <section>
        <h2 className="font-bold">Usage statistics</h2>
        <p>
          We count how many times a provider&apos;s profile is opened and how many times the Call
          and WhatsApp buttons are pressed. These counts are stored with the provider and the time
          only, not with who pressed. Your phone keeps a small local note, so that repeat taps within
          an hour are not counted twice. That note stays on your phone.
        </p>
      </section>

      <section>
        <h2 className="font-bold">Who stores it</h2>
        <p>
          Data is stored and processed by Supabase, our database and authentication provider.
        </p>
      </section>

      <section id="delete">
        <h2 className="font-bold">Deleting your data</h2>
        <p>
          You can delete your review at any time and remove your listing from My listing. You can
          delete your whole account in the app under Account, which removes your account,
          listing, reviews and payment requests. See{' '}
          <Link to="/delete-account" className="text-blue-600">how to delete your account</Link>.
        </p>
      </section>

      <section>
        <h2 className="font-bold">Security</h2>
        <p>
          We use access rules so people can only change their own data. No system is perfectly
          secure, so please use a strong password.
        </p>
      </section>

      <section>
        <h2 className="font-bold">Children</h2>
        <p>Karigar is not intended for children.</p>
      </section>

      <section>
        <h2 className="font-bold">Changes</h2>
        <p>We may update this policy and will change the date above when we do.</p>
      </section>
    </div>
  )
}