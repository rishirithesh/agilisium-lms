"use strict";(()=>{var e={};e.id=7832,e.ids=[7832],e.modules={53524:e=>{e.exports=require("@prisma/client")},72934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},54580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},45869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},20399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},30517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},32081:e=>{e.exports=require("child_process")},6113:e=>{e.exports=require("crypto")},9523:e=>{e.exports=require("dns")},82361:e=>{e.exports=require("events")},57147:e=>{e.exports=require("fs")},13685:e=>{e.exports=require("http")},95687:e=>{e.exports=require("https")},41808:e=>{e.exports=require("net")},72254:e=>{e.exports=require("node:buffer")},6005:e=>{e.exports=require("node:crypto")},93977:e=>{e.exports=require("node:fs/promises")},70612:e=>{e.exports=require("node:os")},49411:e=>{e.exports=require("node:path")},47261:e=>{e.exports=require("node:util")},22037:e=>{e.exports=require("os")},71017:e=>{e.exports=require("path")},12781:e=>{e.exports=require("stream")},24404:e=>{e.exports=require("tls")},57310:e=>{e.exports=require("url")},73837:e=>{e.exports=require("util")},59796:e=>{e.exports=require("zlib")},3239:(e,s,r)=>{r.r(s),r.d(s,{originalPathname:()=>S,patchFetch:()=>I,requestAsyncStorage:()=>g,routeModule:()=>E,serverHooks:()=>A,staticGenerationAsyncStorage:()=>h});var t={};r.r(t),r.d(t,{POST:()=>p});var o=r(40467),i=r(42875),a=r(58492),n=r(967),u=r(51642),d=r(59540),l=r(18101),c=r(31523),m=r(21356);async function p(e){try{let s=await (0,n.I8)();if(!s?.user)return d.NextResponse.json({success:!1,error:"Unauthorized"},{status:401});let r=await e.formData(),t=r.get("file"),o=r.get("sessionId"),i=r.get("title");if(!t||!o||!i)return d.NextResponse.json({success:!1,error:"Missing required fields"},{status:400});let a=s.user.role;if("OVERALL_ADMIN"!==a&&"COURSE_ADMIN"!==a&&"SESSION_HOST"!==a)return d.NextResponse.json({success:!1,error:"Forbidden"},{status:403});let p=await u.db.session.findUnique({where:{id:o},include:{module:!0}});if(!p)return d.NextResponse.json({success:!1,error:"Session not found"},{status:404});if("SESSION_HOST"===a&&p.hostId!==s.user.id||"COURSE_ADMIN"===a&&!await u.db.courseAdmin.findUnique({where:{courseId_userId:{courseId:p.module.courseId,userId:s.user.id}}}))return d.NextResponse.json({success:!1,error:"Forbidden"},{status:403});let E=await u.db.assignment.findFirst({where:{sessionId:o,title:i}});E&&(await (0,l._I)(E.storageKey),await u.db.assignment.delete({where:{id:E.id}}));let g=new Date;g.setHours(g.getHours()+m.YF.ASSIGNMENT_EXPIRY_HOURS);let h=r.get("description")||"",A=await t.arrayBuffer(),S=`assignments/${o}/${Date.now()}-${t.name}`;await (0,l.cT)(S,Buffer.from(A),t.type||"application/octet-stream");let I=await u.db.assignment.create({data:{sessionId:o,title:i,description:h,storageKey:S,expiresAt:g}});try{let e=await u.db.session.findUnique({where:{id:o},include:{module:!0}});if(e)for(let s of(await u.db.courseEnrollment.findMany({where:{courseId:e.module.courseId},include:{student:!0}})))try{let r=await u.db.course.findUnique({where:{id:e.module.courseId}});await (0,c.j)(s.student.email,"assignmentReleased",s.student.name,r?.name||"Course",i,g)}catch(e){console.error("Failed to send assignment notification email:",e)}}catch(e){console.error("Assignment notification error:",e)}return d.NextResponse.json({success:!0,data:I,message:"Assignment created successfully"},{status:201})}catch(e){return console.error("Create assignment error:",e),d.NextResponse.json({success:!1,error:"Internal server error"},{status:500})}}let E=new o.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/assignments/route",pathname:"/api/assignments",filename:"route",bundlePath:"app/api/assignments/route"},resolvedPagePath:"C:\\_Personal_\\Internship 1\\hiring-tool-v2\\agilisium-lms\\app\\api\\assignments\\route.ts",nextConfigOutput:"",userland:t}),{requestAsyncStorage:g,staticGenerationAsyncStorage:h,serverHooks:A}=E,S="/api/assignments/route";function I(){return(0,a.patchFetch)({serverHooks:A,staticGenerationAsyncStorage:h})}},21356:(e,s,r)=>{r.d(s,{YF:()=>t});let t={VIDEO_EXPIRY_DAYS:parseInt(process.env.VIDEO_EXPIRY_DAYS||"7"),ASSIGNMENT_EXPIRY_HOURS:parseInt(process.env.ASSIGNMENT_EXPIRY_HOURS||"24"),ASSESSMENT_EXPIRY_HOURS:parseInt(process.env.ASSESSMENT_EXPIRY_HOURS||"24"),MIN_ATTENDANCE_PERCENT:parseInt(process.env.MIN_ATTENDANCE_PERCENT||"80"),MIN_VIDEO_COMPLETION_PERCENT:parseInt(process.env.MIN_VIDEO_COMPLETION_PERCENT||"90"),MAX_UPLOAD_SIZE_MB:500,MAX_FILE_SIZE_MB:50}},967:(e,s,r)=>{r.d(s,{I8:()=>d,qi:()=>u,w7:()=>c});var t=r(32811),o=r(76431),i=r(51642),a=r(98820);let n={USER_NOT_FOUND:"No account found with this email address.",INVALID_PASSWORD:"Incorrect password. Please try again.",INVALID_EMAIL_DOMAIN:"Access restricted to @agilisium.com domain accounts only.",INVALID_EMAIL_FORMAT:"Please provide a valid email address.",CREDENTIALS_REQUIRED:"Email and password are required.",SERVER_ERROR:"An error occurred during authentication. Please try again later."},{handlers:u,auth:d,signIn:l,signOut:c}=(0,t.ZP)({providers:[(0,o.Z)({name:"Credentials",credentials:{email:{label:"Email",type:"text"},password:{label:"Password",type:"password"}},async authorize(e){let s;if(!e?.email||!e?.password)throw Error(n.CREDENTIALS_REQUIRED);let r=e.email,t=e.password;if(!r.includes("@"))throw Error(n.INVALID_EMAIL_FORMAT);if(!r.endsWith("@agilisium.com"))throw Error(n.INVALID_EMAIL_DOMAIN);try{s=await i.db.user.findUnique({where:{email:r}})}catch(e){throw console.error("Database error during user lookup:",e),Error(n.SERVER_ERROR)}if(!s)throw Error(n.USER_NOT_FOUND);let o=!1;try{o=await a.compare(t,s.passwordHash)}catch(e){throw console.error("Password verification error:",e),Error(n.SERVER_ERROR)}if(!o)throw Error(n.INVALID_PASSWORD);return{id:s.id,email:s.email,name:s.name,role:s.role}}})],callbacks:{jwt:async({token:e,user:s})=>(s&&(e.id=s.id,e.role=s.role),e),session:async({session:e,token:s})=>(s&&e.user&&(e.user.id=s.id,e.user.role=s.role),e)},pages:{signIn:"/login",error:"/login"},session:{strategy:"jwt",maxAge:86400,updateAge:3600},jwt:{maxAge:86400},secret:process.env.NEXTAUTH_SECRET,trustHost:!0})},51642:(e,s,r)=>{r.d(s,{db:()=>a});var t=r(53524),o=r(73768);let i=globalThis;(0,o.N)("DATABASE_URL");let a=i.prisma||new t.PrismaClient},31523:(e,s,r)=>{r.d(s,{j:()=>o});let t={videoUploaded:(e,s,r)=>({subject:`New Video Available: ${r}`,body:`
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
    `}),upcomingDeadline:(e,s,r,t,o)=>({subject:`Reminder: ${r} Deadline Approaching`,body:`
Dear ${e},

This is a reminder that your ${r} "${t}" for the course "${s}" is due soon.

Deadline: ${o.toLocaleString()}

Please complete and submit your work before the deadline.

Go to Course: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `}),resultsPublished:(e,s,r,t,o)=>({subject:`Results Published: ${r}`,body:`
Dear ${e},

Your results for the assessment "${r}" in the course "${s}" have been published.

Your Score: ${t}/${o} (${Math.round(t/o*100)}%)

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
    `})};async function o(e,s,...i){let{sendEmailNotification:a}=await r.e(7566).then(r.bind(r,97566)),n=t[s];if(!n)throw Error(`Email template "${s}" not found`);let{subject:u,body:d}=n(...i);await a(e,u,d)}},73768:(e,s,r)=>{function t(e){let s=process.env[e];if(!s)throw Error(`Missing required environment variable ${e}. Set ${e} in your environment or .env.local before starting the server.`);return s}function o(e,s){let r=process.env[e]??s.map(e=>process.env[e]).find(e=>!!e);if(!r)throw Error(`Missing required environment variable ${e}. Set ${e} or one of ${s.join(", ")}.`);return r}r.d(s,{$:()=>o,N:()=>t})},18101:(e,s,r)=>{r.d(s,{_I:()=>g,km:()=>E,cT:()=>p});let t=require("@aws-sdk/client-s3");var o=r(85736),i=r(73768);let a=(0,i.$)("STORAGE_ENDPOINT",["MINIO_ENDPOINT","R2_ENDPOINT"]),n=(0,i.$)("STORAGE_ACCESS_KEY",["MINIO_ACCESS_KEY","R2_ACCESS_KEY"]),u=(0,i.$)("STORAGE_SECRET_KEY",["MINIO_SECRET_KEY","R2_SECRET_KEY"]),d=process.env.STORAGE_REGION||process.env.MINIO_REGION||"us-east-1",l=process.env.STORAGE_BUCKET||process.env.MINIO_BUCKET||process.env.R2_BUCKET||"lms-assets";(0,i.N)("STORAGE_TYPE");let c=process.env.STORAGE_TYPE?.toLowerCase()||"minio",m=new t.S3Client({endpoint:a,region:d,credentials:{accessKeyId:n,secretAccessKey:u},forcePathStyle:"r2"!==c});async function p(e,s,r){let o=new t.PutObjectCommand({Bucket:l,Key:e,Body:s,ContentType:r});return await m.send(o),e}async function E(e,s=3600){let r=new t.GetObjectCommand({Bucket:l,Key:e});return await (0,o.e)(m,r,{expiresIn:s})}async function g(e){let s=new t.DeleteObjectCommand({Bucket:l,Key:e});await m.send(s)}},40467:(e,s,r)=>{e.exports=r(30517)}};var s=require("../../../webpack-runtime.js");s.C(e);var r=e=>s(s.s=e),t=s.X(0,[6039,9540,8820,4824,5736],()=>r(3239));module.exports=t})();