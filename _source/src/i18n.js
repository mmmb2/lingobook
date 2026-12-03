'use strict';
/* ============================================================
   Strings: Arabic (default) and English
   ============================================================ */
Object.assign(I18N.ar, {
  menu: 'القائمة', nav_home: 'اليوم', nav_library: 'المكتبة', nav_sources: 'المصادر', nav_review: 'المراجعة', nav_templates: 'القوالب', nav_settings: 'الإعدادات',
  ok: 'تمام', cancel: 'إلغاء', close: 'إغلاق', continue: 'كمل', save: 'حفظ', saved: 'اتحفظ', delete: 'حذف', deleted: 'اتحذف', edit: 'تعديل', remove: 'شيل', duplicate: 'نسخ',
  copy_suffix: '(نسخة)', merged: 'اتضاف المصدر للإدخال الموجود', name: 'الاسم', note: 'ملاحظة', time: 'الدقيقة', today: 'النهاردة', yesterday: 'امبارح', days_ago: 'من {n} يوم',
  one_day: '1 يوم', n_days: '{n} يوم', entries: 'الإدخالات', cards: 'الكروت', results: 'النتائج', blank: 'جزء مخفي', listen: 'استمع',

  add_entry: 'إضافة', edit_entry: 'تعديل الإدخال', add_first: 'أضف أول إدخال', add_source_first: 'أضف كورس أو مصدر', add_here: 'أضف هنا', save_add_another: 'حفظ وإضافة تاني',
  err_required: 'اكتب «{f}» الأول', err_name: 'اكتب الاسم', err_link: 'الرابط لازم يبدأ بـ http أو https', err_time: 'اكتب الوقت بالشكل ده 12:30', err_image: 'مقدرتش أقرأ الصورة', err_fields: 'لازم يكون فيه حقل واحد على الأقل',
  err_import: 'الملف ده مش نسخة احتياطية من التطبيق',
  discard_q: 'تتجاهل اللي كتبته؟', discard_b: 'فيه تغييرات متحفظتش.', discard: 'تجاهل', delete_entry_q: 'تحذف الإدخال ده؟',
  dup_title: 'الإدخال ده موجود قبل كده', dup_body: '«{x}» مسجل قبل كده. تحب تضيف المصدر الجديد على الإدخال القديم ولا تحفظه كإدخال منفصل؟', dup_merge: 'أضف المصدر للقديم', dup_new: 'احفظه منفصل',
  list_hint: 'عنصر في كل سطر', source: 'المصدر', sources: 'المصادر', no_source: 'من غير مصدر', new_source_opt: '+ مصدر جديد', add_source: 'إضافة مصدر', lesson: 'الحلقة', lesson_link: 'رابط الحلقة', lesson_link_ph: 'رابط الحلقة (اختياري)',
  tags: 'التاجز', tags_ph: 'اكتب تاج واضغط Enter', deleted_source: 'مصدر محذوف', open_link: 'افتح الرابط',
  review_state: 'حالة المراجعة', st_new: 'جديد', st_due: 'مستحق', st_next: 'الجاية {d}',

  today_page: 'صفحة النهاردة', due_today: 'مستحق للمراجعة', new_cards: 'كروت جديدة', streak: 'أيام متتالية', not_due: 'لسه ميعادها', start_review: 'ابدأ المراجعة', all_caught_up: 'خلصت كل المستحق النهاردة.',
  recent: 'آخر المضاف', see_all: 'الكل', empty_home_t: 'الدفتر فاضي', empty_home_b: 'سجل أول كلمة أو قاعدة سمعتها النهاردة. وتقدر تضيف الكورس اللي بتذاكر منه الأول.',
  backup_never: 'لسه معملتش نسخة احتياطية. بياناتك على الجهاز ده بس.', backup_old: 'مرّ أكتر من أسبوع على آخر نسخة احتياطية.', backup_now: 'احفظ نسخة', mem_warn: 'التخزين مش شغال في المتصفح ده. اللي تسجله هيضيع لما تقفل الصفحة.',

  empty_lib_t: 'المكتبة فاضية', empty_lib_b: 'كل اللي بتسجله هيظهر هنا وتقدر تدور فيه وتفلتره.', search: 'بحث', search_ph: 'دور في الكلمات والمعاني والتاجز', f_type: 'كل الأنواع', f_status: 'كل الحالات',
  sort: 'الترتيب', sort_new: 'الأحدث', sort_old: 'الأقدم', sort_az: 'أبجدي', no_results: 'مفيش نتايج', no_results_b: 'جرب كلمة تانية أو شيل بعض الفلاتر.', show_more: 'اعرض أكتر',

  sources_sub: 'الكورسات والكتب والمسلسلات اللي بتتعلم منها', new_source: 'مصدر جديد', edit_source: 'تعديل المصدر', empty_src_t: 'مفيش مصادر لسه', empty_src_b: 'أضف الكورس اللي بتسمعه (زي كورس على يوتيوب) وسجل تحته كل حلقة.',
  source_name_ph: 'مثلا: كورس قواعد المستوى الأول', kind: 'النوع', kind_course: 'كورس', kind_book: 'كتاب', kind_video: 'فيديوهات', kind_show: 'مسلسل أو فيلم', kind_chat: 'محادثة', kind_other: 'أخرى',
  main_link: 'الرابط الأساسي', main_link_h: 'لو يوتيوب، الدقيقة اللي تكتبها في الإدخال بتفتح الفيديو عندها.', open_source: 'افتح المصدر', review_this: 'راجع المصدر ده', no_source_count: 'إدخالات من غير مصدر',
  no_lesson: 'من غير رقم حلقة', empty_src_entries: 'مفيش إدخالات في المصدر ده لسه.', not_found: 'مش لاقيه', delete_source_q: 'تحذف المصدر ده؟', delete_source_b: 'الإدخالات هتفضل موجودة، بس هيتشال اسم المصدر منها.',

  review_sub: 'راجع الكروت المستحقة', what_to_review: 'عايز تراجع إيه؟', scope_all: 'الكل', scope_source: 'مصدر', scope_tag: 'تاج', scope_tpl: 'نوع', scope_none: 'مفيش خيارات هنا لسه.', include_later: 'ضم الكروت اللي لسه ميعادها',
  empty_rev_t: 'مفيش كروت للمراجعة', empty_rev_b: 'الكلمات والقواعد اللي بتسجلها بتتحول لكروت تلقائي.', nothing_to_review: 'مفيش حاجة للمراجعة دلوقتي', end_session: 'إنهاء الجلسة', show_answer: 'اعرض الإجابة',
  g_again: 'مش فاكر', g_hard: 'صعب', g_good: 'كويس', g_easy: 'سهل', session_done: 'خلصت الجلسة', reviewed: 'اتراجع', review_more: 'كمل مراجعة',

  templates_sub: 'عرّف أي نوع من اللي بتتعلمه بالحقول اللي تناسبه', new_template: 'قالب جديد', edit_template: 'تعديل القالب', delete_tpl_q: 'تحذف القالب ده؟', delete_tpl_b: 'هيتحذف معاه {n} إدخال.',
  restore_builtin: 'رجّع القوالب الجاهزة', tpl_name: 'اسم القالب', tpl_name_ph: 'مثلا: نطق أو Collocation', tpl_first_default: 'العنوان', tpl_fields: 'الحقول', tpl_fields_h: 'أول حقل هو العنوان وهو الوحيد الإجباري.',
  field_name: 'اسم الحقل', field_type: 'نوع الحقل', field_speak: 'زرار نطق', add_field: 'إضافة حقل', move_up: 'فوق', move_down: 'تحت',
  ft_text: 'سطر قصير', ft_long: 'نص طويل', ft_list: 'قايمة', ft_link: 'رابط', ft_image: 'صورة',
  tpl_faces: 'كروت المراجعة', tpl_faces_h: 'كل كارت له وش وضهر. من غير كروت، القالب بيبقى للتسجيل بس.', add_face: 'إضافة كارت', face_name: 'اسم الكارت', face_kind: 'نوع الكارت', face_basic: 'وش وضهر', face_cloze: 'أكمل الفراغ',
  face_front: 'الوش', face_back: 'الضهر', face_extra: 'يظهر مع الإجابة', face_cloze_field: 'الحقل اللي فيه الجملة', faces_dropped: 'اتحفظ. اتشال {n} كارت ناقص.',

  set_look: 'الشكل واللغة', language: 'اللغة', theme: 'المظهر', theme_auto: 'تلقائي', theme_light: 'فاتح', theme_dark: 'داكن', voice: 'نطق الإنجليزي', voice_h: 'بيعتمد على الأصوات المثبتة في جهازك.', no_voice: 'مفيش صوت إنجليزي متاح على الجهاز ده',
  set_review: 'المراجعة', new_per_session: 'كروت جديدة في الجلسة', new_per_session_h: 'الحد الأقصى للكروت الجديدة في كل جلسة.',
  set_data: 'البيانات والنسخ الاحتياطي', data_local: 'بياناتك محفوظة على الجهاز ده بس. احفظ نسخة بشكل دوري وانقلها للجهاز التاني من نفس الزرارين.',
  storage_mem: 'التخزين غير متاح', storage_protected: 'التخزين محمي من المسح التلقائي', storage_normal: 'التخزين عادي (ممكن المتصفح يمسحه لو المساحة قلت)', protect_storage: 'احمِ التخزين', protected_ok: 'التخزين اتحمى', protected_no: 'المتصفح رفض. جرب تثبت التطبيق وتحاول تاني.',
  last_backup: 'آخر نسخة: {d} ({r})', never_backed_up: 'لسه مفيش نسخة احتياطية.', export: 'تصدير نسخة', exported: 'اتحفظت النسخة', share_backup: 'مشاركة النسخة', import: 'استيراد نسخة', imported: 'اتستورد',
  import_title: 'استيراد نسخة احتياطية', import_body: 'في الملف: {e} إدخال، {s} مصدر، {t} قالب. الدمج بيضيف الجديد ويحدّث الأحدث. الاستبدال بيمسح اللي عندك الأول.', import_merge: 'دمج', import_replace: 'استبدال الكل', import_replace_q: 'تستبدل كل بياناتك؟', import_replace_b: 'اللي عندك دلوقتي هيتمسح ويتحط مكانه محتوى الملف.',
  set_install: 'تثبيت التطبيق', install_b: 'ثبّته عشان يفتح كتطبيق ويشتغل من غير نت.', install: 'ثبّت', install_manual: 'على الآيفون: مشاركة ثم «إضافة إلى الشاشة الرئيسية». على أندرويد وكروم: قائمة المتصفح ثم «تثبيت التطبيق».',
  set_danger: 'منطقة خطر', erase_all: 'مسح كل البيانات', erase_q: 'تمسح كل حاجة؟', erase_b: 'هتتمسح الإدخالات والمصادر والقوالب.', erase_q2: 'متأكد؟', erase_b2: 'مفيش رجوع. لو عندك نسخة احتياطية يبقى تمام.',
  update_ready: 'فيه نسخة أحدث من التطبيق', reload: 'حدّث', no_templates: 'مفيش قوالب. أضف قالب الأول.',
});

Object.assign(I18N.en, {
  menu: 'Menu', nav_home: 'Today', nav_library: 'Library', nav_sources: 'Sources', nav_review: 'Review', nav_templates: 'Templates', nav_settings: 'Settings',
  ok: 'OK', cancel: 'Cancel', close: 'Close', continue: 'Continue', save: 'Save', saved: 'Saved', delete: 'Delete', deleted: 'Deleted', edit: 'Edit', remove: 'Remove', duplicate: 'Duplicate',
  copy_suffix: '(copy)', merged: 'Source added to the existing entry', name: 'Name', note: 'Note', time: 'Time', today: 'today', yesterday: 'yesterday', days_ago: '{n} days ago',
  one_day: '1 day', n_days: '{n} days', entries: 'Entries', cards: 'Cards', results: 'Results', blank: 'hidden part', listen: 'Listen',

  add_entry: 'Add', edit_entry: 'Edit entry', add_first: 'Add your first entry', add_source_first: 'Add a course or source', add_here: 'Add here', save_add_another: 'Save and add another',
  err_required: 'Fill in "{f}" first', err_name: 'Enter a name', err_link: 'The link must start with http or https', err_time: 'Write the time like 12:30', err_image: 'Could not read that image', err_fields: 'Keep at least one field',
  err_import: 'That file is not a backup from this app',
  discard_q: 'Discard what you typed?', discard_b: 'You have unsaved changes.', discard: 'Discard', delete_entry_q: 'Delete this entry?',
  dup_title: 'Already in your notebook', dup_body: '"{x}" is already saved. Add the new source to the existing entry, or save it as a separate entry?', dup_merge: 'Add source to existing', dup_new: 'Save separately',
  list_hint: 'One item per line', source: 'Source', sources: 'Sources', no_source: 'No source', new_source_opt: '+ New source', add_source: 'Add source', lesson: 'Lesson', lesson_link: 'Lesson link', lesson_link_ph: 'Lesson link (optional)',
  tags: 'Tags', tags_ph: 'Type a tag, press Enter', deleted_source: 'Deleted source', open_link: 'Open link',
  review_state: 'Review status', st_new: 'New', st_due: 'Due', st_next: 'Next {d}',

  today_page: 'Today\'s page', due_today: 'Due for review', new_cards: 'New cards', streak: 'Day streak', not_due: 'Not due yet', start_review: 'Start review', all_caught_up: 'Everything due today is done.',
  recent: 'Recently added', see_all: 'All', empty_home_t: 'The notebook is empty', empty_home_b: 'Log the first word or rule you heard today. You can add the course you study from first.',
  backup_never: 'You have not made a backup yet. Your data lives on this device only.', backup_old: 'It has been over a week since your last backup.', backup_now: 'Back up now', mem_warn: 'Storage is not available in this browser. What you add will be lost when you close the page.',

  empty_lib_t: 'The library is empty', empty_lib_b: 'Everything you log shows up here, ready to search and filter.', search: 'Search', search_ph: 'Search words, meanings and tags', f_type: 'All types', f_status: 'Any status',
  sort: 'Sort', sort_new: 'Newest', sort_old: 'Oldest', sort_az: 'A to Z', no_results: 'No results', no_results_b: 'Try another word or remove some filters.', show_more: 'Show more',

  sources_sub: 'The courses, books and shows you learn from', new_source: 'New source', edit_source: 'Edit source', empty_src_t: 'No sources yet', empty_src_b: 'Add the course you are following (a YouTube course, say) and log each lesson under it.',
  source_name_ph: 'For example: Grammar course level 1', kind: 'Type', kind_course: 'Course', kind_book: 'Book', kind_video: 'Videos', kind_show: 'Show or movie', kind_chat: 'Conversation', kind_other: 'Other',
  main_link: 'Main link', main_link_h: 'For YouTube, the time you write on an entry opens the video at that moment.', open_source: 'Open source', review_this: 'Review this source', no_source_count: 'Entries without a source',
  no_lesson: 'No lesson number', empty_src_entries: 'No entries from this source yet.', not_found: 'Not found', delete_source_q: 'Delete this source?', delete_source_b: 'Entries stay in your library; only the source name is removed from them.',

  review_sub: 'Go through the cards that are due', what_to_review: 'What do you want to review?', scope_all: 'Everything', scope_source: 'Source', scope_tag: 'Tag', scope_tpl: 'Type', scope_none: 'Nothing to pick here yet.', include_later: 'Include cards that are not due yet',
  empty_rev_t: 'No cards to review', empty_rev_b: 'Words and rules you log turn into cards automatically.', nothing_to_review: 'Nothing to review right now', end_session: 'End session', show_answer: 'Show answer',
  g_again: 'Again', g_hard: 'Hard', g_good: 'Good', g_easy: 'Easy', session_done: 'Session complete', reviewed: 'Reviewed', review_more: 'Review more',

  templates_sub: 'Define any kind of thing you learn, with the fields that suit it', new_template: 'New template', edit_template: 'Edit template', delete_tpl_q: 'Delete this template?', delete_tpl_b: '{n} entries will be deleted with it.',
  restore_builtin: 'Restore built-in templates', tpl_name: 'Template name', tpl_name_ph: 'For example: Pronunciation or Collocation', tpl_first_default: 'Title', tpl_fields: 'Fields', tpl_fields_h: 'The first field is the title and the only required one.',
  field_name: 'Field name', field_type: 'Field type', field_speak: 'Speak button', add_field: 'Add field', move_up: 'Move up', move_down: 'Move down',
  ft_text: 'Short text', ft_long: 'Long text', ft_list: 'List', ft_link: 'Link', ft_image: 'Image',
  tpl_faces: 'Review cards', tpl_faces_h: 'Each card has a front and a back. With no cards, the template is for logging only.', add_face: 'Add card', face_name: 'Card name', face_kind: 'Card type', face_basic: 'Front and back', face_cloze: 'Fill the gap',
  face_front: 'Front', face_back: 'Back', face_extra: 'Shown with the answer', face_cloze_field: 'Field that holds the sentence', faces_dropped: 'Saved. {n} incomplete card(s) removed.',

  set_look: 'Look and language', language: 'Language', theme: 'Appearance', theme_auto: 'Auto', theme_light: 'Light', theme_dark: 'Dark', voice: 'English voice', voice_h: 'Depends on the voices installed on your device.', no_voice: 'No English voice is available on this device',
  set_review: 'Review', new_per_session: 'New cards per session', new_per_session_h: 'The most new cards shown in one session.',
  set_data: 'Data and backup', data_local: 'Your data is stored on this device only. Back up regularly and move it to your other device with the same two buttons.',
  storage_mem: 'Storage is unavailable', storage_protected: 'Storage is protected from automatic cleanup', storage_normal: 'Standard storage (the browser may clear it when space runs low)', protect_storage: 'Protect storage', protected_ok: 'Storage is protected', protected_no: 'The browser declined. Install the app and try again.',
  last_backup: 'Last backup: {d} ({r})', never_backed_up: 'No backup yet.', export: 'Export backup', exported: 'Backup saved', share_backup: 'Share backup', import: 'Import backup', imported: 'Imported',
  import_title: 'Import a backup', import_body: 'The file has {e} entries, {s} sources and {t} templates. Merge adds what is new and keeps the newer copy. Replace erases what you have first.', import_merge: 'Merge', import_replace: 'Replace everything', import_replace_q: 'Replace all your data?', import_replace_b: 'What you have now will be erased and replaced with the file.',
  set_install: 'Install the app', install_b: 'Install it to open like an app and work without internet.', install: 'Install', install_manual: 'On iPhone: Share, then "Add to Home Screen". On Android or Chrome: browser menu, then "Install app".',
  set_danger: 'Danger zone', erase_all: 'Erase all data', erase_q: 'Erase everything?', erase_b: 'Entries, sources and templates will be erased.', erase_q2: 'Are you sure?', erase_b2: 'This cannot be undone. If you have a backup, you are fine.',
  update_ready: 'A newer version is ready', reload: 'Update', no_templates: 'There are no templates. Add a template first.',
});
