# kreshyweb (a.k.a. kreshy.com)
**Live at:** [kreshy.com](https://kreshy.com "live kreshy.com website")

Kreshyweb, or `kreshy.com` by the domain name it is hosted on, is my own personal website and my own personal playground on the interwebs. It serves as a sort of interactive web-based business card, bio, and a pretty face for my portfolio (in the best way possible). 

The first website under the `kreshy.com` domain was built entirely by AI - it was one of my earliest dips into development - and for what it was, it was fine - a gateway to learning. However, along the way I started to feel like I shouldn't let an ugly chaotic AI-built site be my public face. Which is why *THIS* version of kreshyweb is entirely built by yours truly. It is now a lean clean website machine, and I couldn't be happier about it.

<details>
<summary>Show home page screenshot:</summary>

![Home page](.github/screenshots/home.jpg "home page screenshot")

</details>

<details>
<summary>Show projects page screenshot:</summary>

![Projects page with project cards](.github/screenshots/projects.jpg "projects page screenshot")

</details>

<details>
<summary>Show contact page screenshot:</summary>

![Contact page with the contact form](.github/screenshots/contact.jpg "contact page screenshot")

</details>

## Stack:
This site did not use any structural or design frameworks - I instead opted for vanilla HTML, CSS, and JavaScript because I felt like learning the basis for all those frameworks would make it easier to learn those frameworks in the future if need be, instead of committing to one now before I properly solidified the basics. But do not let that fool you: it's not as clunky as it sounds!

The following table describes what does what in my site:

| What | Role |
| --- | --- |
| **Vanilla HTML** | Provides the structure and content for the site. |
| **Vanilla CSS** | What makes my site look like MY site - adds a coherent design to my site. |
| **Vanilla JavaScript** | Adds interactivity to the site - like contact form behavior, the navigation menu, and the project cards. |
| **JSON** | Holds the content for each project card on the projects page. Adding any projects only requires appending the existing JSON with a matching entry for the new project. |
| **Cloudflare Pages** | Acts as the server hosting the website. It deploys the site directly from this repository on every push, and serves it to users super fast. Plus compared to self-hosting the site at home on my home server which would put my home network at risk, it is way safer since they absorb the abuse for me. Also decreases maintenance overhead on my home server, which is always a plus. |
| **Cloudflare Pages Functions** | A serverless HTTP API endpoint that normalizes, validates, and hands off contact form submissions to Resend's API for email delivery (more about that next). |
| **Resend** | An email delivery service that takes my contact form submissions after the Cloudflare Pages Functions script has done its magic on them, and delivers them to my inbox. Essentially, it's a fancy mailman. |

## External assets used:
This website uses a few externally sourced assets which I have outlined below along with their licensing info:
- **[IBM Plex Sans, IBM Plex Serif and IBM Plex Mono](https://github.com/IBM/plex "IBM Plex font family repository")**:
    - Licensed under **SIL Open Font License 1.1** (`assets/fonts/LICENSE.txt`)
- **[Font Awesome Free](https://fontawesome.com "Font Awesome website")**:
    - Icons licensed under **CC BY 4.0**
    - Fonts licensed under **OFL**
    - Code licensed under **MIT**
    - License file can be found in this repo at `assets/vendor/fontawesome/LICENSE.txt`
- **[Annie L. Pressland's garden watercolors](https://commons.wikimedia.org/wiki/Category:Annie_L._Pressland "Wikimedia Commons topic on Annie L. Pressland")**: 
    - Public domain out-of-copyright images, sourced from Wikimedia Commons


## Running locally:
Since this site is a personal site I don't see why anyone would want to run my site locally. But if you do for whatever reason, that's fine by me. Just make sure to use a local HTTP file server to make it work properly.

For example, in the project directory on your computer:
```bash
python -m http.server
```
Then open your browser and navigate to http://localhost:8000

**Note:** Depending on your python version and/or operating system, you may need to replace "`python`" in that command with "`python3`".

You should probably also be aware that the contact form will not work locally without `npx wrangler pages dev .` and a Resend API key in a `.dev.vars` file. But even then, it was never intended for that. It was always meant to run on Cloudflare's side in place of a traditional worker backend, with a Resend API key in the Pages built-in secrets manager. 

### Why is a local server necessary?
Good question! Strictly speaking it's not - but it is if you want the projects page to work properly. The projects page loads the data for the project cards via `fetch` - browsers do **not** like that when you're running the site locally as `file://`. Therefore the easy fix is a local HTTP server.

## Contact:
If you have any thoughts, ideas, issues, feelings, advice, or the like for this website, please feel free to contact me! You can do so using the following methods:

- The [contact form](https://kreshy.com/contact "kreshy.com contact form")
- Direct email: [kresh@kreshy.com](mailto:kresh@kreshy.com "my email address")
- Opening an issue in this repository

In any case I will try to do my best to respond to you as soon as I have the time and energy to do so.

## License:
The code in this repository is licensed under MIT license (See the `LICENSE` file in project repository).

External assets listed above are licensed under their own respective licenses.