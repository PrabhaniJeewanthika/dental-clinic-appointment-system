# Dentist meeting: demo and questions

About 20 minutes. The aim is to learn how the clinic really works, not to sell the system.

**Ask question 1 before showing anything.** Once the dentist has seen the screens, the answer will be about the screens and not about the clinic.

## Before the meeting

Do this 10 to 15 minutes before, because the sample patients are placed around the current time.

1. Stop the app (`Ctrl + C` in its window).
2. In the `app` folder, delete the test data. This removes every booking in the app, so only do it while all the data is invented:
   ```powershell
   Remove-Item -Recurse .data
   ```
3. Start it again with `npm start`.
4. Open http://localhost:3000/clinic and log in.
5. Beside **Sample Sanduni**, choose **More options → Patient's page**. It opens in a new tab. Put the two windows side by side: clinic on the left, patient on the right.
6. Keep a pen and the answer sheet below ready.

The app runs only on this laptop, so the dentist's own phone cannot open it yet.

## Part 1: Listen (5 minutes)

> "ඩොක්ටර්, මම රෝගියෙක් විදිහට දැක්කා 5:30ට දීපු වේලාව සමහර දවස්වලට 7:00 විතර වෙනවා. ඒක වෙන්නේ ඇයි කියලා තේරුම් ගන්නයි මට ඕනේ."
>
> (As a patient, I noticed that a 5:30 appointment sometimes starts around 7:00. I want to understand why.)

Ask question 1, then stay quiet and write. If the answer is short, ask: "අන්තිමට එහෙම වුණු දවසේ මොකද වුණේ?" (What happened the last time?)

## Part 2: Show (7 minutes)

| | Do this | What changes | Say |
|---|---|---|---|
| 1 | Point at the clinic screen | One patient in the chair, four waiting, "Running 35 min late" | "මේ අද දවසේ ලැයිස්තුව. නම් ඔක්කොම බොරු නම්." (This is today's list. All the names are invented.) |
| 2 | Point at the patient's page | Booked time, and an expected time 35 minutes later | "රෝගියාට ගෙදර ඉඳන්ම නියම වේලාව පේනවා." (The patient sees the real time from home.) |
| 3 | Add a patient: **Emergency**, any name, **Tooth removal** | The emergency goes first. Everyone else moves 30 minutes later | "හදිසි රෝගියෙක් ආවොත් හැමෝගෙම වේලාව වෙනස් වෙනවා." (When an emergency comes, everyone's time changes.) |
| 4 | Refresh the patient's page | Sanduni's expected time is 30 minutes later | "කවුරුත් කෝල් කරන්න ඕනේ නෑ." (Nobody has to phone.) |
| 5 | Press **Finish treatment**, then refresh the patient's page | The times move earlier, because the treatment ended early | "ඉක්මනින් ඉවර වුණොත් වේලාවත් ඉස්සරහට එනවා." (If you finish early, the times move earlier.) |
| 6 | Open http://localhost:3000, choose a service, change to සිංහල | Services, free times, language | "රෝගියා වේලාව වෙන් කරන්නේ මෙහෙමයි." (This is how a patient books.) |

The patient's page also updates by itself every 30 seconds. Refreshing only saves waiting.

If something breaks, leave it and go to the questions. The answers matter more than the demo.

## Part 3: The 6 questions (8 minutes)

**1. What usually causes the delay?** *(ask first, before the demo)*
ප්‍රමාද වෙන්නේ වැඩියෙන්ම මොන හේතුවට ද?
Listen for: long treatments, emergencies, late patients, a late start. Do not read these out unless the dentist is stuck.
*Decides:* whether the system is solving the right problem.

**2. Is this service list right, and how long does each one really take?**
මේ සේවා ලැයිස්තුව හරි ද? එක එකකට ඇත්තටම කොච්චර වෙලා යනවා ද?
Ask for the usual time and the longest time.
*Decides:* the length of each booking, and how good the estimate is.

**3. During a busy evening, who could press Arrived, Start and Finish?**
වැඩ වැඩි වෙලාවක මේ බට්න් ඔබන්න පුළුවන් කාට ද? ඩොක්ටර්ට ද, උදව්කරුවෙකුට ද?
*Decides:* if nobody can press them, the live times will be wrong, and we need a simpler way.

**4. When someone books online, should it be confirmed at once, or should the clinic approve it first?**
ඔන්ලයින් වෙන් කළ ගමන් ස්ථිර වෙන්න ඕනේ ද, නැත්නම් ඔබ අනුමත කරන්න ඕනේ ද?
*Decides:* whether an approval step is needed.

**5. Which days and hours is the clinic open, and when is it closed?**
සායනය ඇරලා තියෙන්නේ මොන දවස්වල, කීයේ ඉඳන් කීයට ද? නිවාඩු දවස් මොනවා ද?
*Decides:* the times patients can choose. The app now uses a guess: Monday to Saturday, 4:00 pm to 8:00 pm.

**6. How should patients be told that their turn is near: free browser alerts, or SMS that the clinic pays for?**
රෝගියාගේ වාරය ළං වුණාම දැනුම් දෙන්නේ කොහොම ද? නොමිලේ බ්‍රවුසර් දැනුම්දීමක් ද, සායනය ගෙවන SMS ද?
Browser alerts need the patient's permission, and iPhones need an extra step.
*Decides:* which alerts to build.

**Close with:** "මේකේ ඔබට වැඩක් නැති දේවල් මොනවා ද? අඩු දේවල් මොනවා ද?" (What here is not useful to you? What is missing?)

## If the dentist asks

- **Can we use it now?** Not yet. It first needs secure hosting, backups, your agreement, and a check of the data protection rules.
- **Will it stop the delays?** Not known yet. It shows patients the real time. Whether waiting gets shorter has to be measured.
- **Can patients still phone?** Yes. The clinic adds phone bookings, walk-ins and emergencies on the same screen.
- **How much will it cost?** Not worked out yet. It depends on hosting and on the answer to question 6.

Do not promise a date or a price in this meeting.

## Answer sheet

Print this or copy it to paper. **Do not save the dentist's name, the clinic's name or any patient's details in this repository, because it is public.**

| Question | Answer, in the dentist's own words | Fact or guess? |
|---|---|---|
| 1. Cause of delay | | |
| 2. Services and lengths | | |
| 3. Who presses the buttons | | |
| 4. Confirm or approve | | |
| 5. Opening hours | | |
| 6. Type of alert | | |
| Not useful / missing | | |

**The same day:** write the notes up while they are fresh, then send the dentist a short summary and ask, "Did I understand this correctly?" After that, change the matching **[Assumption]** labels in the [system design](system-design.md).
