---
title: للمشرفين — طلب اتصال ChatGPT
---

# للمشرفين — طلب اتصال ChatGPT

**حتى التحقق في 14 أكتوبر 2026، لم يقدّم المشروع طلبًا ولم يتلقَّ موافقة تكامل عام، ولم يكن خادمه المستضاف منشورًا.** هذه الصفحة للمشرفين. على المستخدمين مراجعة [حالة اتصال خطة ChatGPT](/config/chatgpt-plan). تسجل الروابط والحقول والمتطلبات أدناه ذلك التاريخ.

## 1. فتح نموذج الاهتمام الرسمي

افتح [طلب معرّف عميل](https://developers.openai.com/siwc/request-client-id) واختر **نموذج اهتمام Sign in with ChatGPT**، أو افتح النموذج [الإنجليزي](https://openai.com/form/sign-in-with-chatgpt-interest/) أو [الصيني](https://openai.com/zh-Hans-CN/form/sign-in-with-chatgpt-interest/) مباشرة. إكمال هذا النموذج لا ينشئ معرّف عميل فورًا.

<img src="/guides/chatgpt-application/01-request-client-id.jpg" alt="رابط نموذج الاهتمام على صفحة OpenAI الرسمية" width="1280" height="720" loading="lazy" />

لقطة شاشة: [OpenAI Developers](https://developers.openai.com/siwc/request-client-id)، 14 أكتوبر 2026؛ صفحة فعلية، غير معدّلة.

عند ذلك التحقق، وصفت OpenAI تجربة محدودة لشركاء تجاريين مختارين ووجّهت مطوري المصادر المفتوحة إلى الوثائق. يمكن للمشرفين الأفراد وصف مشروعهم بصدق، لكن القبول وجدول مراجعة لم يُوعدا. إذا كان لديك ممثل OpenAI، فاتبع [دليل الموقع](https://developers.openai.com/siwc/website) للاتصال به.

يسعى Nutqo إلى تدفق إضافة عام باستخدام خطط ChatGPT. توجّه [وثائق خطة المصادر المفتوحة](https://developers.openai.com/siwc/token-sharing-open-source) التطبيقات المدفوعة أو المستضافة عن بُعد إلى نموذج الاهتمام. لا يمنح وضع المصدر المفتوح وحده إذن استضافة عامة.

<img src="/guides/chatgpt-application/02-interest-form-top.jpg" alt="إرشادات الشركاء التجاريين والمصادر المفتوحة على النموذج الصيني" width="1280" height="720" loading="lazy" />

لقطة شاشة: [نموذج اهتمام OpenAI الصيني](https://openai.com/zh-Hans-CN/form/sign-in-with-chatgpt-interest/)، 14 أكتوبر 2026؛ الحقول فارغة، غير مُرسلة.

## 2. إكمال معلومات المشروع

سُجلت هذه الحقول الثمانية في ذلك التاريخ. العلامات النجمية تشير إلى الحقول المطلوبة. استخدم تفاصيلك الفعلية دون اختراع شركة أو هوية.

| الحقل | المعلومات |
| --- | --- |
| بريد العمل * | عنوان فعلي يمكنك تلقي رد فيه |
| اسم العائلة * | اسم عائلتك |
| الاسم الأول * | اسمك الأول |
| اسم الشركة * | شركتك الفعلية؛ لمشروع شخصي، اشرح بصدق، على سبيل المثال `Independent open-source developer / Nutqo project`. لا تضمن هذه الصياغة الأهلية |
| عنوان URL للموقع * | `https://hamdanaltawaf-cpu.github.io/Nutqo/`، مع المستودع في وصف المنتج |
| المسمى الوظيفي | دورك الفعلي، مثل `Open-source maintainer`؛ اختياري |
| القدرات * | الخيار الثاني: تسجيل الدخول وطلبات ذكاء اصطناعي خطة ChatGPT |
| المنتجات * | الميزات وحالة المصدر المفتوح وحالة استخدام الإضافة والاستضافة المخططة؛ راجع المسودة أدناه |

<img src="/guides/chatgpt-application/03-interest-form-fields.jpg" alt="حقول الشخص والمشروع والقدرات في النموذج الصيني" width="1280" height="720" loading="lazy" />

لقطة شاشة: [نموذج اهتمام OpenAI الصيني](https://openai.com/zh-Hans-CN/form/sign-in-with-chatgpt-interest/)، 14 أكتوبر 2026؛ الحقول فارغة، غير مُرسلة.

لا يفعّل تسجيل دخول الهوية وحده طلبات ذكاء اصطناعي الخطة. يفصل [الدليل الرسمي السريع](https://developers.openai.com/siwc/quickstart) بين هاتين القدرتين. يجب على المستخدمين أيضًا تلبية متطلبات الحساب وتفويض استخدام الخطة.

## 3. وصف منتج قابل للنسخ

تحقق من حالة المشروع الفعلية قبل النسخ. تصف هذه المسودة الطلب دون ادعاء موافقة أو خادم منشور.

```text
Nutqo is an open-source browser extension for bilingual webpage translation, reading assistance, and writing. We would like eligible users to sign in with ChatGPT and authorize ChatGPT plan usage for these AI features.

Our intended public experience is sign-in and automatic return to the extension, without asking users to install a local runtime or perform developer setup. We are requesting approval for a hosted backend to manage the approved authentication and inference flow. This backend is planned and is not currently deployed.

Please confirm the supported client type, registered callback requirements, ChatGPT plan usage permissions, and whether this hosted browser-extension integration is eligible.

Project: https://github.com/hamdanaltawaf-cpu/Nutqo
Website: https://hamdanaltawaf-cpu.github.io/Nutqo/
```

<img src="/guides/chatgpt-application/04-interest-form-plan-and-product.jpg" alt="أذونات الخطة ووصف المنتج وإجراء الإرسال في النموذج الصيني" width="1280" height="720" loading="lazy" />

لقطة شاشة: [نموذج اهتمام OpenAI الصيني](https://openai.com/zh-Hans-CN/form/sign-in-with-chatgpt-interest/)، 14 أكتوبر 2026؛ الحقول فارغة، لم يُضغط إرسال.

لم يطلب النموذج الأولي في ذلك التاريخ عنوان URL لاستدعاء راجع أو معرّف عميل أو خادم OAuth مكتملًا. صِف المشروع والخطة الحقيقيين أولًا. ليست هذه اللقطات طلبًا؛ ما زال الإرسال يتطلب تأكيد الأهلية والأذونات.

## 4. تأكيد شروط التكامل

قبل تصميم التدفق أو نشره، أكّد مع OpenAI:

- **التطبيق ونوع العميل:** موافقة للإضافة والخادم، نوع عميل عام أو سري، ومعرّف عميل مُسنَد.
- **الاستدعاءات الراجعة:** عناوين URL دقيقة للتطوير والإنتاج والعودة المدعومة إلى الإضافة. لا يملك Nutqo استدعاءً راجعًا عامًا معتمدًا.
- **استخدام الخطة:** موافقة على طلبات ذكاء اصطناعي الخطة والنطاقات ومتطلبات الحساب والنماذج والحدود.
- **الاستضافة:** إذن ومتطلبات لتبادل الرموز وحمايتها وتحديثها واستنتاجها.

عند ذلك التحقق، كان [دليل الموقع](https://developers.openai.com/siwc/website) يغطي الهوية فقط. استخدم [دليل تسجيل خطة المصادر المفتوحة](https://developers.openai.com/siwc/token-sharing-open-source/sign-in) استدعاء HTTP راجعًا على `127.0.0.1`، دون توثيق `chrome.identity` للإضافة أو استدعاءات HTTPS لاستخدام الخطة. ما زال تدفق إضافة عام بحاجة إلى تأكيد رسمي.

سيغيّر خادم مخطط تدفق البيانات الموصوف في [سياسة الخصوصية](/guide/privacy) الحالية. قبل التنفيذ والإطلاق بعد الموافقة، افصح عن تخزين بيانات الاعتماد الفعلي وتمرير المحتوى والإلغاء والحذف والاحتفاظ. يجب أن تسبق فحوص الموافقة والنشر وتفويض الحسابات الحقيقية إصدارًا عامًا.
