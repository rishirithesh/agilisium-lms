"use strict";(()=>{var e={};e.id=3002,e.ids=[3002],e.modules={53524:e=>{e.exports=require("@prisma/client")},54580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},45869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},20399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},30517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},32081:e=>{e.exports=require("child_process")},6113:e=>{e.exports=require("crypto")},9523:e=>{e.exports=require("dns")},82361:e=>{e.exports=require("events")},57147:e=>{e.exports=require("fs")},13685:e=>{e.exports=require("http")},95687:e=>{e.exports=require("https")},41808:e=>{e.exports=require("net")},22037:e=>{e.exports=require("os")},71017:e=>{e.exports=require("path")},12781:e=>{e.exports=require("stream")},24404:e=>{e.exports=require("tls")},57310:e=>{e.exports=require("url")},73837:e=>{e.exports=require("util")},59796:e=>{e.exports=require("zlib")},10923:(e,s,r)=>{r.r(s),r.d(s,{originalPathname:()=>y,patchFetch:()=>$,requestAsyncStorage:()=>P,routeModule:()=>h,serverHooks:()=>w,staticGenerationAsyncStorage:()=>A});var t={};r.r(t),r.d(t,{POST:()=>T});var i=r(40467),a=r(42875),o=r(58492),n=r(59540),l=r(51642),d=r(98820),c=r(16769);c.Ry({email:c.Z_().email("Invalid email format").endsWith("@agilisium.com","Only @agilisium.com emails allowed"),password:c.Z_().min(6,"Password must be at least 6 characters")});let u=c.Ry({email:c.Z_().email("Invalid email format").endsWith("@agilisium.com","Only @agilisium.com emails allowed"),name:c.Z_().min(2,"Name must be at least 2 characters").max(100),password:c.Z_().min(8,"Password must be at least 8 characters"),confirmPassword:c.Z_()}).refine(e=>e.password===e.confirmPassword,{message:"Passwords do not match",path:["confirmPassword"]});c.Ry({currentPassword:c.Z_(),newPassword:c.Z_().min(8,"Password must be at least 8 characters"),confirmPassword:c.Z_()}).refine(e=>e.newPassword===e.confirmPassword,{message:"Passwords do not match",path:["confirmPassword"]}),c.Ry({name:c.Z_().min(3,"Course name must be at least 3 characters").max(255),description:c.Z_().min(10,"Description must be at least 10 characters"),passwordCode:c.Z_().min(4,"Password code must be at least 4 characters").max(20),startDate:c.hT(),endDate:c.hT(),thumbnail:c.Pp(File,{message:"Thumbnail must be a valid file"}).optional()}).refine(e=>e.endDate>e.startDate,{message:"End date must be after start date",path:["endDate"]}),c.Ry({title:c.Z_().min(2,"Module title required").max(255),description:c.Z_().min(5,"Description required"),order:c.Rx().int().min(0),courseId:c.Z_().uuid("Invalid course ID")}),c.Ry({title:c.Z_().min(2,"Session title required").max(255),description:c.Z_().min(5,"Description required"),date:c.hT(),hostId:c.Z_().uuid("Invalid host ID")}),c.Ry({title:c.Z_().min(2,"Assignment title required").max(255),description:c.Z_().min(5,"Description required"),file:c.Pp(File,{message:"File is required"})});let m=c.Ry({question:c.Z_().min(5,"Question required"),options:c.IX(c.Z_()).min(2,"At least 2 options required").max(10),correctIndex:c.Rx().int().min(0).max(9),marks:c.Rx().int().min(1).max(100)}),p=c.Ry({question:c.Z_().min(5,"Question required"),expectedAnswer:c.Z_().min(10,"Expected answer required"),marks:c.Rx().int().min(1).max(100)});c.Ry({title:c.Z_().min(2,"Assessment title required").max(255),questions:c.IX(c.G0([m,p])).min(1,"At least one question required")}),c.Ry({title:c.Z_().min(2,"Assessment title required").max(255),type:c.Km(["MCQ","DESCRIPTIVE","MIXED"]),passingPercentage:c.Rx().min(0).max(100),attemptsAllowed:c.Rx().int().min(1).max(10),timeLimit:c.Rx().int().min(5).max(480),totalMarks:c.Rx().int().min(10).max(1e3),randomize:c.O7().default(!1),questions:c.IX(c.G0([m,p])).min(1,"At least one question required")}),c.Ry({answers:c.IM(c.G0([c.Z_(),c.Rx(),c.IX(c.Z_())]))}),c.Ry({email:c.Z_().email(),isPresent:c.G0([c.i0("true"),c.i0("false"),c.i0("1"),c.i0("0")]).transform(e=>"true"===e||"1"===e)}),c.Ry({passingPercentage:c.Rx().min(0).max(100),attemptsAllowed:c.Rx().int().min(1),timeLimit:c.Rx().int().min(5),minAttendance:c.Rx().min(0).max(100),minVideoCompletion:c.Rx().min(0).max(100)}),c.Ry({submissionId:c.Z_().uuid(),score:c.Rx().int().min(0),feedback:c.Z_().optional()});var f=r(31523),g=r(25564);async function T(e){try{let s,r;let t=await e.json();console.log(`[AUTH] Registration attempt for email: ${t.email}`);let i=u.safeParse(t);if(!i.success){let e=i.error.errors[0].message||"Validation failed";return console.error("[AUTH] Registration validation failed:",e),n.NextResponse.json({success:!1,error:e,code:"VALIDATION_ERROR"},{status:400})}let{email:a,name:o,password:c}=i.data;if(console.log(`[AUTH] Validation passed for ${a}`),!a.endsWith("@agilisium.com"))return console.error(`[AUTH] Invalid domain for ${a}`),n.NextResponse.json({success:!1,error:"Only @agilisium.com email addresses are allowed.",code:"INVALID_DOMAIN"},{status:400});if(await l.db.user.findUnique({where:{email:a}}))return console.error(`[AUTH] Email already registered: ${a}`),n.NextResponse.json({success:!1,error:"This email address is already registered. Please sign in or contact support.",code:"EMAIL_EXISTS"},{status:409});console.log(`[AUTH] Checking OTP verification for ${a}`);let m=await l.db.emailOTP.findFirst({where:{email:a,verified:!0},orderBy:{createdAt:"desc"}});if(!m)return console.error(`[AUTH] Email not verified for ${a} - no verified OTP found`),n.NextResponse.json({success:!1,error:"Email verification required. Please verify your email address first.",code:"EMAIL_NOT_VERIFIED"},{status:400});if(console.log(`[AUTH] OTP found and verified for ${a}`),new Date>m.expiresAt)return console.error(`[AUTH] OTP expired for ${a}`),n.NextResponse.json({success:!1,error:"Verification code has expired. Please request a new one.",code:"OTP_EXPIRED"},{status:400});try{console.log(`[AUTH] Hashing password for ${a}`),s=await d.hash(c,12)}catch(e){return console.error(`[AUTH] Password hashing error for ${a}:`,e),n.NextResponse.json({success:!1,error:"Failed to process password. Please try again.",code:"PASSWORD_HASH_ERROR"},{status:500})}try{console.log(`[AUTH] Creating user account for ${a}`),r=await l.db.user.create({data:{email:a,name:o,passwordHash:s,role:"STUDENT"}}),console.log(`[AUTH] User account created successfully for ${a}. User ID: ${r.id}`)}catch(e){return console.error(`[AUTH] Database error during user creation for ${a}:`,e),n.NextResponse.json({success:!1,error:"Failed to create account. Please try again.",code:"DB_ERROR"},{status:500})}try{console.log(`[AUTH] Cleaning up OTP for ${a}`),await (0,g.m5)(a),console.log(`[AUTH] OTP cleaned up successfully for ${a}`)}catch(e){console.error(`[AUTH] Failed to clean up OTP for ${a}:`,e)}try{console.log(`[AUTH] Sending welcome email to ${a}`),await (0,f.j)(a,"registrationSuccess",o),console.log(`[AUTH] Welcome email sent successfully to ${a}`)}catch(e){console.error(`[AUTH] Failed to send welcome email to ${a}:`,e)}return console.log(`[AUTH] Registration completed successfully for ${a}`),n.NextResponse.json({success:!0,data:{id:r.id,email:r.email,name:r.name,role:r.role},message:"Account created successfully. Please log in."},{status:201})}catch(e){return console.error("[AUTH] Unexpected registration error:",e),n.NextResponse.json({success:!1,error:"An unexpected error occurred. Please try again later.",code:"SERVER_ERROR"},{status:500})}}let h=new i.AppRouteRouteModule({definition:{kind:a.x.APP_ROUTE,page:"/api/auth/register/route",pathname:"/api/auth/register",filename:"route",bundlePath:"app/api/auth/register/route"},resolvedPagePath:"C:\\_Personal_\\Internship 1\\hiring-tool-v2\\agilisium-lms\\app\\api\\auth\\register\\route.ts",nextConfigOutput:"",userland:t}),{requestAsyncStorage:P,staticGenerationAsyncStorage:A,serverHooks:w}=h,y="/api/auth/register/route";function $(){return(0,o.patchFetch)({serverHooks:w,staticGenerationAsyncStorage:A})}},51642:(e,s,r)=>{r.d(s,{db:()=>o});var t=r(53524),i=r(73768);let a=globalThis;(0,i.N)("DATABASE_URL");let o=a.prisma||new t.PrismaClient},31523:(e,s,r)=>{r.d(s,{j:()=>i});let t={videoUploaded:(e,s,r)=>({subject:`New Video Available: ${r}`,body:`
Dear ${e},

A new video has been uploaded for the session "${r}" in the course "${s}".

Please log in to the LMS to watch the video. Note that videos are available for only 7 days from the date of upload.

Watch Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),assignmentReleased:(e,s,r,t)=>({subject:`New Assignment: ${r}`,body:`
Dear ${e},

A new assignment has been released for the course "${s}".

Assignment: ${r}
Deadline: ${t.toLocaleString()}

Please submit your work before the deadline. Submissions after the deadline will not be accepted.

Submit Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),assessmentReleased:(e,s,r,t)=>({subject:`Assessment Available: ${r}`,body:`
Dear ${e},

A new assessment has been released for the course "${s}".

Assessment: ${r}
Deadline: ${t.toLocaleString()}

Complete the assessment before the deadline to have your responses evaluated.

Start Assessment: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),upcomingDeadline:(e,s,r,t,i)=>({subject:`Reminder: ${r} Deadline Approaching`,body:`
Dear ${e},

This is a reminder that your ${r} "${t}" for the course "${s}" is due soon.

Deadline: ${i.toLocaleString()}

Please complete and submit your work before the deadline.

Go to Course: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),resultsPublished:(e,s,r,t,i)=>({subject:`Results Published: ${r}`,body:`
Dear ${e},

Your results for the assessment "${r}" in the course "${s}" have been published.

Your Score: ${t}/${i} (${Math.round(t/i*100)}%)

Review Feedback: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),certificateIssued:(e,s,r)=>({subject:`Certificate Issued: ${s}`,body:`
Dear ${e},

Congratulations! You have successfully completed the course "${s}" and have been issued a certificate.

Certificate ID: ${r}

Download Certificate: ${process.env.NEXTAUTH_URL}/student/certificates

Best regards,
Agilisium LMS Team
    `}),certificateRevoked:(e,s,r)=>({subject:`Certificate Revoked: ${s}`,body:`
Dear ${e},

Your certificate for the course "${s}" has been revoked.

${r?`Reason: ${r}`:""}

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
    `}),userRoleUpdated:(e,s)=>({subject:"Your Role Has Been Updated",body:`
Dear ${e},

Your role has been updated to: ${s}

Please log out and log back in to see your updated permissions.

Best regards,
Agilisium LMS Team
    `}),verifyEmailOTP:(e,s,r=10)=>({subject:"Your Agilisium LMS Email Verification Code",body:`
Dear ${e},

Welcome to Agilisium LMS! Your email verification code is:

${s}

This code will expire in ${r} minutes. Do not share this code with anyone.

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
    `})};async function i(e,s,...a){let{sendEmailNotification:o}=await r.e(7566).then(r.bind(r,97566)),n=t[s];if(!n)throw Error(`Email template "${s}" not found`);let{subject:l,body:d}=n(...a);await o(e,l,d)}},73768:(e,s,r)=>{function t(e){let s=process.env[e];if(!s)throw Error(`Missing required environment variable ${e}. Set ${e} in your environment or .env.local before starting the server.`);return s}function i(e,s){let r=process.env[e]??s.map(e=>process.env[e]).find(e=>!!e);if(!r)throw Error(`Missing required environment variable ${e}. Set ${e} or one of ${s.join(", ")}.`);return r}r.d(s,{$:()=>i,N:()=>t})},25564:(e,s,r)=>{r.d(s,{Ek:()=>n,cw:()=>l,m5:()=>d});var t=r(98820),i=r(51642);async function a(e){return t.hash(e,12)}async function o(e,s){return t.compare(e,s)}async function n(e,s=10){let r=Math.floor(1e5+9e5*Math.random()).toString(),t=await a(r),o=new Date(Date.now()+6e4*s);return await i.db.emailOTP.deleteMany({where:{email:e}}),await i.db.emailOTP.create({data:{email:e,otp:t,expiresAt:o,verified:!1,attempts:0}}),r}async function l(e,s,r=5){try{let t=await i.db.emailOTP.findFirst({where:{email:e},orderBy:{createdAt:"desc"}});if(!t)return console.log(`[OTP] No OTP record found for email: ${e}`),{success:!1,error:"No OTP found for this email. Please request a new OTP.",code:"OTP_NOT_FOUND"};if(console.log(`[OTP] Found OTP record for ${e}. Verified: ${t.verified}, Attempts: ${t.attempts}`),new Date>t.expiresAt)return console.log(`[OTP] OTP expired for ${e}`),await i.db.emailOTP.delete({where:{id:t.id}}),{success:!1,error:"OTP has expired. Please request a new OTP.",code:"OTP_EXPIRED"};if(t.attempts>=r)return console.log(`[OTP] Max attempts (${r}) exceeded for ${e}`),await i.db.emailOTP.delete({where:{id:t.id}}),{success:!1,error:"Too many failed attempts. Please request a new OTP.",code:"OTP_TOO_MANY_ATTEMPTS"};if(!await o(s,t.otp)){let s=t.attempts+1;if(await i.db.emailOTP.update({where:{id:t.id},data:{attempts:s}}),console.log(`[OTP] Invalid OTP for ${e}. Attempts: ${s}/${r}`),s>=r)return{success:!1,error:"Invalid OTP. Too many invalid attempts. Please request a new OTP.",code:"OTP_TOO_MANY_ATTEMPTS"};return{success:!1,error:"Invalid OTP. Please try again.",code:"INVALID_OTP"}}return console.log(`[OTP] OTP verified successfully for ${e}`),await i.db.emailOTP.update({where:{id:t.id},data:{verified:!0}}),{success:!0}}catch(s){return console.error(`[OTP] Error verifying OTP for ${e}:`,s),{success:!1,error:"An error occurred during verification. Please try again.",code:"OTP_VERIFICATION_ERROR"}}}async function d(e){try{let s=await i.db.emailOTP.deleteMany({where:{email:e}});console.log(`[OTP] Removed ${s.count} OTP record(s) for ${e}`)}catch(s){throw console.error(`[OTP] Error removing OTP for ${e}:`,s),s}}}};var s=require("../../../../webpack-runtime.js");s.C(e);var r=e=>s(s.s=e),t=s.X(0,[6039,9540,8820,3261],()=>r(10923));module.exports=t})();