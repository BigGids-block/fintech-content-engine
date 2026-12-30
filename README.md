# Fintech Content Engine

It's 9am. Your fintech's post is already written.

This reads the news, your website and what people are asking online, then sends you finished posts on Telegram through the day. You don't have to ask. You can also send it a voice note about something a customer said.

Every post comes with a receipt: where it came from, and what to check before it goes out. It never publishes anything. A person says yes and posts it.

Built with n8n, Google Sheets, Gemini and Telegram.

**Don't want to set it up yourself?** Message [@_biggids on X](https://x.com/_biggids) and I'll do it with you.

## What arrives, and when

| Time | What it looks at |
|---|---|
| 7:40, 13:40, 19:40 | Fintech news on your topics |
| 9:10 | A famous brand story from [The Collectors](https://readthecollectors.com), matched to something true about your company |
| 11:10 | Your own website and FAQ |
| 15:10 | Questions people ask on Reddit and Hacker News |
| 17:40 | A post saved earlier, if the day was quiet |
| Any time | A voice note, message, X post link or article link you send the bot |

Times are in the Africa/Lagos time zone. Change that in the workflow's settings, and change the times in the "What is due?" step. If one of these fails, or your computer was off, it tries again until it works.

## What a message looks like

> **Company, X**
>
> A CFO told us she sends a wire on Friday and doesn't sleep until Tuesday.
>
> We asked what she does on Saturday.
>
> "Refresh."
>
> 🧾 **From:** your notes, row 12
> **Check first:** She is happy to be quoted.

That one is a made-up example, to show the format.

## How it keeps the bad ones away from you

- **It skips things.** Anything vague, or outside your topics, gets no post, and it tells you why.
- **A second AI scores every draft.** It is told to be harsh. Weak drafts are rewritten or thrown out. If Google's AI is too busy to edit, the post waits. You never get an unedited one.
- **Plain code checks the AI.** It flags numbers that are not in your notes, quotes that are not word for word, X posts that are too long, marketing words, feelings nobody mentioned, and news posts written from the headline only.
- **It learns your taste.** It looks at what you edit, approve, post and skip.
- **Good extras are saved.** They wait in the idea bank for a quiet day.

These checks catch a lot. They do not catch everything, so read each post before it goes out.

## What is in this repo

| File | What it does |
|---|---|
| `workflows/1-content-engine.json` | Finds things to post about, writes the posts and sends them to you |
| `workflows/2-telegram-in.json` | Takes voice notes, messages and links from Telegram |
| `sheet/Code.gs` | A small script inside your sheet that lets n8n read and write it |

## Set it up

You need n8n, a Google account, a Gemini API key and a Telegram bot. n8n has to stay running, so use a computer that stays on, or a hosted n8n account.

**1. The sheet**
1. Create a new Google Sheet, then open **Extensions > Apps Script**.
2. Replace what is there with `sheet/Code.gs` and save.
3. Choose `setUp` in the menu at the top and click **Run**. It creates the three tabs.
4. Click **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Copy the link that ends in `/exec`.
5. Fill in the "Company" tab. Three answers switch things on:
   - **Website** turns on the daily look at your site.
   - **Listen for** turns on the search for questions online.
   - **News to watch** is what it searches the news for.

**2. n8n**
1. Import both files from `workflows/`.
2. Pick your Gemini credential on every Gemini step, including the two backup steps. Pick your Telegram credential on the "Tell me on Telegram" step. Use the same bot for that credential and for `bot_token` below, so everything arrives in one chat.
3. Open the **Settings** step in each workflow and fill in the values:

| Setting | What goes there |
|---|---|
| `sheet_link` | The link ending in `/exec` |
| `sheet_id` | The long ID in your sheet's address, used for the "Open the sheet" link |
| `telegram_chat_id` | Where posts are sent. @userinfobot tells you yours |
| `allowed_chat_ids` | Who can use the bot, separated by commas |
| `bot_token` | Your bot's token from @BotFather |
| `stories_link` | Leave it, or empty it to turn off the brand stories |

4. Run each one once by hand, then publish both.

**Already using the older version?** Your sheet still works. Add rows called `Website`, `Listen for` and `Posts to learn from` to the "Company" tab.

## Keep these private

- **The `/exec` link works like a password.** Anyone who has it can read the three tabs, and can add or change rows in "Add here" and "Posts". If it gets out, archive the deployment and make a new one.
- **The bot token is stored in the Settings step** of the Telegram workflow. Clear it before you export or share that workflow.
- **Your notes go to Gemini.** Leave out customer names and anything you would not want to share with it.

## Why it is built this way

- **A script in the sheet instead of a Google sign-in.** Google sign-ins for apps in testing mode expire after 7 days, which kept breaking the automation. The script has no such expiry and can only open this one sheet.
- **n8n collects Telegram messages every minute** instead of waiting for Telegram to call it. That means it works on a laptop with no public address.
- **One job at a time.** Every 5 minutes it does the next thing that is due, so a slow answer never holds up the rest.
- **The sheet is read again right before saving,** so moving a row while the AI is writing does not put the result on the wrong line.

## Limits

- It only runs while n8n is running.
- Gemini's free plan allows a limited number of requests a day. It is also sometimes overloaded. Posts wait and try again, so some arrive late.
- The bot must not have a webhook set, or be used by another workflow with a Telegram trigger.
- It reads single X links you send. It does not search X.
- Carousels and videos come out as outlines and scripts, not finished designs.
- News posts are based on headlines, so read the story before posting.
