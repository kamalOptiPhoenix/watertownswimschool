# Site audit — watertownswim.in (Wix)

Captured 16 Dec 2026 from the live site. Desktop (1440px) and mobile (390px) full-page screenshots
of every page were taken for pixel-perfect comparison. They are stored outside the repo and go into
`docs/reference/` once we agree on a home for binary files (see "Open questions").

`watertownswim.com` 301-redirects to `www.watertownswim.in`.

## Pages (18) — URLs are kept exactly, so no redirects are needed at launch

| Wix URL                   | Title                                            | Notes                                                                                                                       |
| ------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `/`                       | Water Town Swim School \| Best Baby Swim Classes | Hero, YouTube video, intro, gallery slider, testimonials slider, newsletter pop-up (first name, last name, email, PIN code) |
| `/about-us`               | About Us                                         |                                                                                                                             |
| `/our-curriculum-1`       | Our Curriculum                                   | Linked from nav                                                                                                             |
| `/our-curriculum`         | Our Curriculum                                   | **Duplicate**, not in nav. Recommend a 301 to `/our-curriculum-1` (or swap)                                                 |
| `/testimonials`           | Testimonials                                     | 2 YouTube embeds                                                                                                            |
| `/gallery`                | Gallery                                          | 16 images                                                                                                                   |
| `/copy-of-gallery`        | In the News                                      | Wix default slug; recommend `/in-the-news` + 301                                                                            |
| `/programs`               | Programs                                         | Main programme content                                                                                                      |
| `/classes`                | Classes                                          | Not in nav                                                                                                                  |
| `/register`               | Register                                         | Body is a **custom HTML embed** (`filesusr.com`) — contents needed from Wix                                                 |
| `/book-online`            | Book Online                                      | Wix Bookings stub page, not in nav                                                                                          |
| `/enquire-now`            | Enquire Now                                      | Wix form                                                                                                                    |
| `/faqs`                   | FAQs                                             | YouTube embed + form                                                                                                        |
| `/blog`                   | Blog                                             | List of 20 posts                                                                                                            |
| `/own-a-franchise`        | Own a Franchise                                  | YouTube embed + enquiry form                                                                                                |
| `/our-mascots`            | Our Mascots                                      | Not in nav                                                                                                                  |
| `/privacy-policy`         | Privacy Policy                                   | Needs DPDP Act review (children's data)                                                                                     |
| `/accesibility-statement` | Accesibility Statement                           | Misspelt slug; keep URL, fix title. Optional 301 to `/accessibility-statement`                                              |

### Blog posts (20) — keep `/post/<slug>`

Two need a decision before migration:

- `/post/your-title-what-s-your-blog-about` — Wix placeholder post, recommend unpublish.
- `/post/best-swim-schools-in-india-...-parents-1` — near-duplicate of the post without `-1`.

## Navigation

Home · About Us (Our Curriculum, Testimonials, Gallery, In the News) · Programs · Register ·
Enquire Now · FAQs · Blog · Own a Franchise.

Top bar (purple): email, two WhatsApp numbers, one phone number.
Footer: Quick Links (About, Courses, Pricing, Careers, FAQs, Privacy Policy, Accessibility, Site Map),
Locations (Andaz Delhi, Aerocity), WhatsApp numbers, email, socials (Instagram, Facebook, X, YouTube).

## Design tokens (measured)

| Token      | Value                      | Use                                 |
| ---------- | -------------------------- | ----------------------------------- |
| Purple     | `#5013C5` rgb(80,19,197)   | Main text colour, top bar, headings |
| Blue       | `#0B61F4` rgb(11,97,244)   | Section backgrounds, buttons        |
| Cream      | `#F8F3E8` rgb(248,243,232) | Text on dark, form fields           |
| Light blue | `#BDCFEB` rgb(189,207,235) | Footer background                   |
| Pale blue  | `#E5EBFA`                  | Section backgrounds                 |
| Slate      | `#35465C`                  | Occasional backgrounds              |

### Fonts

| Wix name         | Use                                  | Licence                                               |
| ---------------- | ------------------------------------ | ----------------------------------------------------- |
| Arima Madurai    | Body and most UI (15/18px, 400/700)  | Google Fonts (OFL) — free to self-host                |
| Junegull         | Big display headings ("OUR GALLERY") | **Confirm licence with client**                       |
| Letter Magic     | Hero heading                         | **Confirm licence with client**                       |
| Riffic Free Bold | Accents                              | **Confirm licence with client**                       |
| Myriad Pro       | Some text                            | Adobe — **needs Adobe Fonts licence or a substitute** |

Arial and Wix system fonts appear in Wix widgets (forms, blog) and will be replaced by the site fonts.

## Third-party embeds

- YouTube: home, FAQs, testimonials (2), in-the-news, own-a-franchise. Rebuild as click-to-load
  facades (no YouTube scripts until the visitor presses play) — big performance win.
- WhatsApp links (`wa.me`).
- Custom HTML embed on `/register` — unknown contents.

## Issues found on the live site

- Footer/top-bar link for **+91 8527211937 opens WhatsApp for +91 7428395777** (wrong number).
  The footer also says that number is "currently not available".
- Homepage newsletter pop-up appears on load and covers the hero; it collects PIN code without a
  consent notice.
- A large empty purple band on the homepage below the video (likely an animation or an empty strip).
- Footer "Pricing" goes to `/register`; "Careers" and "Site Map" have no page.

## Open questions for the client

1. What is inside the `/register` HTML embed (a form, a payment link, a third-party tool)?
2. Original logo (SVG) and full-resolution photos/videos.
3. Licences for Junegull, Letter Magic, Riffic and Myriad Pro (or approval of substitutes).
4. Where do the Wix form submissions (enquiry, franchise, newsletter) go today — email, Wix CRM, Mailchimp?
5. Keep the newsletter pop-up?
6. Which duplicate pages and posts can be retired?
