"use strict";(()=>{var e={};e.id=9415,e.ids=[9415],e.modules={53524:e=>{e.exports=require("@prisma/client")},54580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},45869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},20399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},30517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},32081:e=>{e.exports=require("child_process")},6113:e=>{e.exports=require("crypto")},9523:e=>{e.exports=require("dns")},82361:e=>{e.exports=require("events")},57147:e=>{e.exports=require("fs")},13685:e=>{e.exports=require("http")},95687:e=>{e.exports=require("https")},41808:e=>{e.exports=require("net")},22037:e=>{e.exports=require("os")},71017:e=>{e.exports=require("path")},12781:e=>{e.exports=require("stream")},24404:e=>{e.exports=require("tls")},57310:e=>{e.exports=require("url")},73837:e=>{e.exports=require("util")},59796:e=>{e.exports=require("zlib")},9532:(e,r,s)=>{s.r(r),s.d(r,{originalPathname:()=>g,patchFetch:()=>h,requestAsyncStorage:()=>p,routeModule:()=>m,serverHooks:()=>f,staticGenerationAsyncStorage:()=>T});var t={};s.r(t),s.d(t,{POST:()=>c});var o=s(40467),i=s(42875),a=s(58492),n=s(59540),u=s(51642),l=s(25564),d=s(31523);async function c(e){try{let{email:r,name:s}=await e.json();if(console.log(`[OTP-SEND] OTP request for email: ${r}`),!r||"string"!=typeof r)return console.error("[OTP-SEND] Invalid email provided"),n.NextResponse.json({success:!1,error:"Email address is required.",code:"INVALID_EMAIL"},{status:400});if(!r.endsWith("@agilisium.com"))return console.error(`[OTP-SEND] Invalid domain for ${r}`),n.NextResponse.json({success:!1,error:"Only @agilisium.com email addresses are allowed.",code:"INVALID_DOMAIN"},{status:400});if(!s||"string"!=typeof s)return console.error(`[OTP-SEND] No name provided for ${r}`),n.NextResponse.json({success:!1,error:"User name is required.",code:"INVALID_NAME"},{status:400});if(await u.db.user.findUnique({where:{email:r}}))return console.error(`[OTP-SEND] Email already registered: ${r}`),n.NextResponse.json({success:!1,error:"This email is already registered. Please try logging in or use a different email.",code:"EMAIL_EXISTS"},{status:409});console.log(`[OTP-SEND] Creating OTP for ${r}`);let t=await (0,l.Ek)(r,10);console.log(`[OTP-SEND] OTP created for ${r}`);try{console.log(`[OTP-SEND] Sending OTP email to ${r}`),await (0,d.j)(r,"verifyEmailOTP",s,t,10),console.log(`[OTP-SEND] OTP email sent successfully to ${r}`)}catch(e){return console.error(`[OTP-SEND] Failed to send OTP email to ${r}:`,e),n.NextResponse.json({success:!1,error:"Failed to send verification code. Please try again.",code:"EMAIL_SEND_FAILED"},{status:500})}return console.log(`[OTP-SEND] OTP process completed successfully for ${r}`),n.NextResponse.json({success:!0,data:{email:r,message:"Verification code sent successfully. Check your email."}},{status:200})}catch(e){return console.error("[OTP-SEND] Unexpected error:",e),n.NextResponse.json({success:!1,error:"An unexpected error occurred. Please try again later.",code:"SERVER_ERROR"},{status:500})}}let m=new o.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/auth/otp/send/route",pathname:"/api/auth/otp/send",filename:"route",bundlePath:"app/api/auth/otp/send/route"},resolvedPagePath:"C:\\_Personal_\\Internship 1\\hiring-tool-v2\\agilisium-lms\\app\\api\\auth\\otp\\send\\route.ts",nextConfigOutput:"",userland:t}),{requestAsyncStorage:p,staticGenerationAsyncStorage:T,serverHooks:f}=m,g="/api/auth/otp/send/route";function h(){return(0,a.patchFetch)({serverHooks:f,staticGenerationAsyncStorage:T})}},51642:(e,r,s)=>{s.d(r,{db:()=>a});var t=s(53524),o=s(73768);let i=globalThis;(0,o.N)("DATABASE_URL");let a=i.prisma||new t.PrismaClient},31523:(e,r,s)=>{s.d(r,{j:()=>o});let t={videoUploaded:(e,r,s)=>({subject:`New Video Available: ${s}`,body:`
Dear ${e},

A new video has been uploaded for the session "${s}" in the course "${r}".

Please log in to the LMS to watch the video. Note that videos are available for only 7 days from the date of upload.

Watch Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),assignmentReleased:(e,r,s,t)=>({subject:`New Assignment: ${s}`,body:`
Dear ${e},

A new assignment has been released for the course "${r}".

Assignment: ${s}
Deadline: ${t.toLocaleString()}

Please submit your work before the deadline. Submissions after the deadline will not be accepted.

Submit Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),assessmentReleased:(e,r,s,t)=>({subject:`Assessment Available: ${s}`,body:`
Dear ${e},

A new assessment has been released for the course "${r}".

Assessment: ${s}
Deadline: ${t.toLocaleString()}

Complete the assessment before the deadline to have your responses evaluated.

Start Assessment: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),upcomingDeadline:(e,r,s,t,o)=>({subject:`Reminder: ${s} Deadline Approaching`,body:`
Dear ${e},

This is a reminder that your ${s} "${t}" for the course "${r}" is due soon.

Deadline: ${o.toLocaleString()}

Please complete and submit your work before the deadline.

Go to Course: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),resultsPublished:(e,r,s,t,o)=>({subject:`Results Published: ${s}`,body:`
Dear ${e},

Your results for the assessment "${s}" in the course "${r}" have been published.

Your Score: ${t}/${o} (${Math.round(t/o*100)}%)

Review Feedback: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),certificateIssued:(e,r,s)=>({subject:`Certificate Issued: ${r}`,body:`
Dear ${e},

Congratulations! You have successfully completed the course "${r}" and have been issued a certificate.

Certificate ID: ${s}

Download Certificate: ${process.env.NEXTAUTH_URL}/student/certificates

Best regards,
Agilisium LMS Team
    `}),certificateRevoked:(e,r,s)=>({subject:`Certificate Revoked: ${r}`,body:`
Dear ${e},

Your certificate for the course "${r}" has been revoked.

${s?`Reason: ${s}`:""}

If you have any questions, please contact the course administrator.

Best regards,
Agilisium LMS Team
    `}),registrationSuccess:e=>({subject:"Welcome to Agilisium LMS",body:`
Dear ${e},

Welcome to the Agilisium Learning Management System. Your account has been created successfully.

You can now log in and browse available courses.

Login: ${process.env.NEXTAUTH_URL}/login

If you have any questions or issues, please contact our support team.

Best regards,
Agilisium LMS Team

[This is an automated e-mail, please do not reply. Begin a new support ticket if you need assistance.]
    `}),userRoleUpdated:(e,r)=>({subject:"Your Role Has Been Updated",body:`
Dear ${e},

Your role has been updated to: ${r}

Please log out and log back in to see your updated permissions.

Best regards,
Agilisium LMS Team
    `}),verifyEmailOTP:(e,r,s=10)=>({subject:"Your Agilisium LMS Email Verification Code",body:`
Dear ${e},

Welcome to Agilisium LMS! Your email verification code is:

${r}

This code will expire in ${s} minutes. Do not share this code with anyone.

If you did not sign up for an Agilisium LMS account, please ignore this email.

Best regards,
Agilisium LMS Team

[This is an automated email. Please do not reply.]
    `}),emailVerificationReminder:e=>({subject:"Complete Your Agilisium LMS Registration",body:`
Dear ${e},

Please verify your email address to complete your Agilisium LMS registration.

If you did not receive a verification code, you can request a new one.

Complete Registration: ${process.env.NEXTAUTH_URL}/register

Best regards,
Agilisium LMS Team

[This is an automated email. Please do not reply.]
    `})};async function o(e,r,...i){let{sendEmailNotification:a}=await s.e(7566).then(s.bind(s,97566)),n=t[r];if(!n)throw Error(`Email template "${r}" not found`);let{subject:u,body:l}=n(...i);await a(e,u,l)}},73768:(e,r,s)=>{function t(e){let r=process.env[e];if(!r)throw Error(`Missing required environment variable ${e}. Set ${e} in your environment or .env.local before starting the server.`);return r}function o(e,r){let s=process.env[e]??r.map(e=>process.env[e]).find(e=>!!e);if(!s)throw Error(`Missing required environment variable ${e}. Set ${e} or one of ${r.join(", ")}.`);return s}s.d(r,{$:()=>o,N:()=>t})},25564:(e,r,s)=>{s.d(r,{Ek:()=>n,cw:()=>u,m5:()=>l});var t=s(98820),o=s(51642);async function i(e){return t.hash(e,12)}async function a(e,r){return t.compare(e,r)}async function n(e,r=10){let s=Math.floor(1e5+9e5*Math.random()).toString(),t=await i(s),a=new Date(Date.now()+6e4*r);return await o.db.emailOTP.deleteMany({where:{email:e}}),await o.db.emailOTP.create({data:{email:e,otp:t,expiresAt:a,verified:!1,attempts:0}}),s}async function u(e,r,s=5){try{let t=await o.db.emailOTP.findFirst({where:{email:e},orderBy:{createdAt:"desc"}});if(!t)return console.log(`[OTP] No OTP record found for email: ${e}`),{success:!1,error:"No OTP found for this email. Please request a new OTP.",code:"OTP_NOT_FOUND"};if(console.log(`[OTP] Found OTP record for ${e}. Verified: ${t.verified}, Attempts: ${t.attempts}`),new Date>t.expiresAt)return console.log(`[OTP] OTP expired for ${e}`),await o.db.emailOTP.delete({where:{id:t.id}}),{success:!1,error:"OTP has expired. Please request a new OTP.",code:"OTP_EXPIRED"};if(t.attempts>=s)return console.log(`[OTP] Max attempts (${s}) exceeded for ${e}`),await o.db.emailOTP.delete({where:{id:t.id}}),{success:!1,error:"Too many failed attempts. Please request a new OTP.",code:"OTP_TOO_MANY_ATTEMPTS"};if(!await a(r,t.otp)){let r=t.attempts+1;if(await o.db.emailOTP.update({where:{id:t.id},data:{attempts:r}}),console.log(`[OTP] Invalid OTP for ${e}. Attempts: ${r}/${s}`),r>=s)return{success:!1,error:"Invalid OTP. Too many invalid attempts. Please request a new OTP.",code:"OTP_TOO_MANY_ATTEMPTS"};return{success:!1,error:"Invalid OTP. Please try again.",code:"INVALID_OTP"}}return console.log(`[OTP] OTP verified successfully for ${e}`),await o.db.emailOTP.update({where:{id:t.id},data:{verified:!0}}),{success:!0}}catch(r){return console.error(`[OTP] Error verifying OTP for ${e}:`,r),{success:!1,error:"An error occurred during verification. Please try again.",code:"OTP_VERIFICATION_ERROR"}}}async function l(e){try{let r=await o.db.emailOTP.deleteMany({where:{email:e}});console.log(`[OTP] Removed ${r.count} OTP record(s) for ${e}`)}catch(r){throw console.error(`[OTP] Error removing OTP for ${e}:`,r),r}}},40467:(e,r,s)=>{e.exports=s(30517)}};var r=require("../../../../../webpack-runtime.js");r.C(e);var s=e=>r(r.s=e),t=r.X(0,[6039,9540,8820],()=>s(9532));module.exports=t})();