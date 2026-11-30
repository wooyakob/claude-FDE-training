# ClinicWait: worked example

Idea: "Patients want to see wait times at their community health clinic before they go."

## 1. Product requirement
Mobile app for iPhone and Android 10+. Patients sign in with Google or Apple, find the community health clinic nearest them, and see its current wait time, which clinic reception updates every 30 minutes. A patient can sign in, find their clinic, and see its wait time in under 5 taps.

## 2. Technical spec
- **Stack**
  - Mobile: Flutter (one codebase, iOS + Android)
  - Auth: Firebase Auth (Google + Apple SSO)
  - Data: Firestore (live listeners, offline cache)
  - Nearby search: geohash on clinic coordinates
  - Staff input: simple web page (PWA), one big "update wait time" button
  - Reminders: Cloud Function pings staff every 30 minutes
- **Flow**
  - Patient: signs in, grants location, sees the nearest clinic and its wait time on the home screen. 3 taps for new users, 0 for returning users.
  - Receptionist: signs in with SSO, sees their clinic page, enters a wait time. The last-updated timestamp is recorded automatically.
- **Data**
  - `clinics`: name, address, lat/lng, geohash, phone
  - `waitTimes`: clinicId, minutes, updatedAt
  - `staff`: uid, clinicId
- **Security rule**: only staff can write their own clinic's wait time. Patients can only read.

## 3. Acceptance tests
1. A patient with an iPhone or Android 10+ phone and a free account sees the clinic's wait time update live when staff change it.
2. A patient signs in with Google or Apple and sees a wait time in fewer than 5 taps.
3. A patient with location on sees the nearest clinic first.
4. A receptionist signs in with Google or Apple and updates their clinic's wait time.
5. A receptionist gets an email reminder every 30 minutes to update.

## 4. Edge cases
6. Older devices: the app runs on Android 10 and the oldest supported iOS.
7. Location denied: the patient can search by ZIP code instead.
8. Receptionist doesn't update: after 60 minutes with no update, the patient sees a warning and the clinic's phone number.
9. Poor connectivity at reception: the staff page queues the update and sends it when the connection returns.

## 5. Success metric
A patient sees a wait time in under 5 taps, and staff update on time at least 80% of the time.

## Assumptions
- Android 10+ rather than 15+, because many patients use older phones.
