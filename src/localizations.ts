import { LocalizationManager, localizationManager } from './localization.js';

const spanishMessages = {
  'rule/img-alt-missing': {
    description: 'A la imagen le falta texto alternativo',
    whyItMatters: 'Los lectores de pantalla no pueden transmitir el significado de las imágenes sin texto alternativo.',
    howToFix: 'Añade un atributo alt a la imagen. Si es decorativa, usa alt="".'
  },
  'rule/aria-role-valid': {
    description: 'El elemento tiene un rol ARIA inválido',
    whyItMatters: 'Los roles ARIA inválidos confunden a las tecnologías asistivas.',
    howToFix: 'Usa un rol ARIA válido de la especificación WAI-ARIA.'
  },
  'rule/button-name': {
    description: 'El botón no tiene nombre accesible',
    whyItMatters: 'Los botones sin nombre accesible son inutilizables para usuarios de lectores de pantalla.',
    howToFix: 'Proporciona texto visible, aria-label, aria-labelledby o title.'
  },
  'rule/link-name': {
    description: 'El enlace no tiene nombre accesible',
    whyItMatters: 'Los enlaces sin nombre accesible son inutilizables para usuarios de lectores de pantalla.',
    howToFix: 'Proporciona texto visible, aria-label o aria-labelledby.'
  },
  'rule/form-label': {
    description: 'El elemento de formulario no tiene etiqueta',
    whyItMatters: 'Sin etiquetas, los campos de formulario son inutilizables para usuarios de lectores de pantalla.',
    howToFix: 'Asocia un elemento <label> usando el atributo for o envuelve el input.'
  },
  'rule/html-lang-valid': {
    description: 'El documento no tiene atributo lang',
    whyItMatters: 'Sin atributo lang, los lectores de pantalla usan el perfil de voz incorrecto.',
    howToFix: 'Añade un atributo lang al elemento <html> con un código de idioma válido.'
  },
  'rule/meta-viewport': {
    description: 'La meta viewport desactiva el zoom',
    whyItMatters: 'Desactivar el zoom impide a usuarios con baja visión enlargar el contenido.',
    howToFix: 'Elimina user-scalable=no de la meta viewport, o establece maximum-scale >= 2.'
  },
  'rule/duplicate-id': {
    description: 'Se encontró atributo ID duplicado',
    whyItMatters: 'Los IDs duplicados rompen asociaciones de etiquetas y referencias ARIA.',
    howToFix: 'Asegúrate de que todos los atributos id sean únicos en el documento.'
  },
  'rule/heading-order': {
    description: 'Los niveles de encabezado saltan',
    whyItMatters: 'Saltar niveles de encabezado rompe el esquema del documento.',
    howToFix: 'Usa encabezados en orden secuencial sin saltar niveles.'
  },
  'rule/skip-link': {
    description: 'Falta enlace de saltar navegación',
    whyItMatters: 'Sin enlace de saltar, usuarios de teclado deben tabular por toda la navegación.',
    howToFix: 'Añade un enlace de saltar navegación como primer elemento enfocable.'
  },
  'rule/focus-visible': {
    description: 'Indicador de foco ausente',
    whyItMatters: 'Sin indicadores de foco visibles, usuarios de teclado no pueden ver el elemento enfocado.',
    howToFix: 'Asegúrate de que todos los elementos interactivos tengan estilos de foco visibles.'
  },
  'rule/landmark-main': {
    description: 'Falta landmark principal',
    whyItMatters: 'Sin landmark principal, usuarios de lectores de pantalla no pueden navegar al contenido principal.',
    howToFix: 'Añade role="main" al contenedor de contenido principal o usa elemento <main>.'
  }
};

const frenchMessages = {
  'rule/img-alt-missing': {
    description: "L'image n'a pas de texte alternatif",
    whyItMatters: 'Les lecteurs écran ne peuvent pas transmettre le sens des images sans texte alternatif.',
    howToFix: "Ajoutez un attribut alt à l'image. Si elle est décorative, utilisez alt=''."
  },
  'rule/aria-role-valid': {
    description: "L'élément a un rôle ARIA invalide",
    whyItMatters: 'Les rôles ARIA invalides thérapeut les technologies assistives.',
    howToFix: "Utilisez un rôle ARIA valide de la spécification WAI-ARIA."
  },
  'rule/button-name': {
    description: "Le bouton n'a pas de nom accessible",
    whyItMatters: 'Les boutons sans nom accessible sont inutilisables pour les utilisateurs de lecteurs écran.',
    howToFix: 'Fournissez du texte visible, aria-label, aria-labelledby ou title.'
  },
  'rule/link-name': {
    description: "Le lien n'a pas de nom accessible",
    whyItMatters: 'Les liens sans nom accessible sont inutilisables pour les utilisateurs de lecteurs écran.',
    howToFix: 'Fournissez du texte visible, aria-label ou aria-labelledby.'
  },
  'rule/form-label': {
    description: "L'élément de formulaire n'a pas d'étiquette",
    whyItMatters: "Sans étiquettes, les champs de formulaire sont inutilisables pour les utilisateurs de lecteurs écran.",
    howToFix: "Associez un élément <label> avec l'attribut for ou enveloppez l'input."
  },
  'rule/html-lang-valid': {
    description: "Le document n'a pas d'attribut lang",
    whyItMatters: "Sans attribut lang, les lecteurs écran utilisent le mauvais profil vocal.",
    howToFix: "Ajoutez un attribut lang à l'élément <html> avec un code langue valide."
  },
  'rule/meta-viewport': {
    description: 'Meta viewport désactive le zoom',
    whyItMatters: "Désactiver le zoom empêche les utilisateurs malvoyants d'agrandir le contenu.",
    howToFix: "Supprimez user-scalable=no de la meta viewport, ou définissez maximum-scale >= 2."
  },
  'rule/duplicate-id': {
    description: 'Attribut ID en double trouvé',
    whyItMatters: 'Les IDs en double cassent les associations de labels et références ARIA.',
    howToFix: "Assurez-vous que tous les attributs id sont uniques dans le document."
  },
  'rule/heading-order': {
    description: 'Les niveaux de titre sautent',
    whyItMatters: 'Sauter des niveaux de titre casse le plan du document.',
    howToFix: "Utilisez des titres en ordre séquentiel sans sauter de niveaux."
  },
  'rule/skip-link': {
    description: "Lien de saut de navigation manquant",
    whyItMatters: 'Sans lien de saut, les utilisateurs clavier doivent tabuler par toute la navigation.',
    howToFix: "Ajoutez un lien de saut de navigation comme premier élément focalisable."
  },
  'rule/focus-visible': {
    description: 'Indicateur de focus manquant',
    whyItMatters: "Sans indicateurs de focus visibles, les utilisateurs clavier ne peuvent pas voir l'élément focalisé.",
    howToFix: "Assurez-vous que tous les éléments interactifs ont des styles de focus visibles."
  },
  'rule/landmark-main': {
    description: 'Landmark principal manquant',
    whyItMatters: 'Sans landmark principal, les utilisateurs d assistants ne peuvent pas naviguer vers le contenu principal.',
    howToFix: "Ajoutez role='main' au conteneur de contenu principal ou utilisez l'élément <main>."
  }
};

const germanMessages = {
  'rule/img-alt-missing': {
    description: 'Bild fehlt Alternativtext',
    whyItMatters: 'Bildschirmleser können die Bedeutung von Bildern ohne Alternativtext nicht vermitteln.',
    howToFix: 'Fügen Sie ein alt-Attribut zum Bild hinzu. Wenn es dekorativ ist, verwenden Sie alt="".'
  },
  'rule/aria-role-valid': {
    description: 'Element hat ungültige ARIA-Rolle',
    whyItMatters: 'Ungültige ARIA-Rollen verwirren Hilfstechnologien.',
    howToFix: 'Verwenden Sie eine gültige ARIA-Rolle aus der WAI-ARIA-Spezifikation.'
  },
  'rule/button-name': {
    description: 'Schaltfläche hat keinen barrierefreien Namen',
    whyItMatters: 'Schaltflächen ohne barrierefreien Namen sind für Screenreader-Nutzer unbrauchbar.',
    howToFix: 'Geben Sie sichtbaren Text, aria-label, aria-labelledby oder title an.'
  },
  'rule/link-name': {
    description: 'Link hat keinen barrierefreien Namen',
    whyItMatters: 'Links ohne barrierefreien Namen sind für Screenreader-Nutzer unbrauchbar.',
    howToFix: 'Geben Sie sichtbaren Text, aria-label oder aria-labelledby an.'
  },
  'rule/form-label': {
    description: 'Formularelement fehlt Beschriftung',
    whyItMatters: 'Ohne Beschriftungen sind Formulareingaben für Screenreader-Nutzer unbrauchbar.',
    howToFix: 'Verknüpfen Sie ein <label>-Element mit dem for-Attribut oder umschließen Sie das Input.'
  },
  'rule/html-lang-valid': {
    description: 'Dokument fehlt lang-Attribut',
    whyItMatters: 'Ohne lang-Attribut verwenden Screenreader das falsche Sprachprofil.',
    howToFix: 'Fügen Sie ein lang-Attribut zum <html>-Element mit einem gültigen Sprachcode hinzu.'
  },
  'rule/meta-viewport': {
    description: 'Meta-Viewport deaktiviert Zoomen',
    whyItMatters: 'Deaktivieren des Zoom verhindert, dass Nutzer mit Sehbehinderung Inhalte vergrößern können.',
    howToFix: 'Entfernen Sie user-scalable=no aus dem Viewport-Meta-Tag oder setzen Sie maximum-scale >= 2.'
  },
  'rule/duplicate-id': {
    description: 'Doppelte ID-Attribut gefunden',
    whyItMatters: 'Doppelte IDs brechen Label-Assoziationen und ARIA-Referenzen.',
    howToFix: 'Stellen Sie sicher, dass alle ID-Attribute im Dokument eindeutig sind.'
  },
  'rule/heading-order': {
    description: 'Überschriften-Ebenen überspringen',
    whyItMatters: 'Überspringen von Überschriften-Ebenen bricht die Dokumentstruktur.',
    howToFix: 'Verwenden Sie Überschriften in sequenzieller Reihenfolge ohne Ebenen zu überspringen.'
  },
  'rule/skip-link': {
    description: 'Navigation-Überspringen-Link fehlt',
    whyItMatters: 'Ohne Überspringen-Link müssen Tastaturnutzer durch alle Navigationstabellen tabben.',
    howToFix: 'Fügen Sie einen Navigation-Überspringen-Link als erstes fokussierbares Element hinzu.'
  },
  'rule/focus-visible': {
    description: 'Fokusindikator fehlt',
    whyItMatters: 'Ohne sichtbare Fokusindikatoren können Tastaturnutzer nicht sehen, welches Element fokussiert ist.',
    howToFix: 'Stellen Sie sicher, dass alle interaktiven Elemente sichtbare Fokusstile haben.'
  },
  'rule/landmark-main': {
    description: 'Haupt-Landmark fehlt',
    whyItMatters: 'Ohne Haupt-Landmark können Screenreader-Nutzer nicht zum Hauptinhalt navigieren.',
    howToFix: 'Fügen Sie role="main" zum Hauptinhaltscontainer hinzu oder verwenden Sie ein <main>-Element.'
  }
};

const chineseMessages = {
  'rule/img-alt-missing': {
    description: '图片缺少替代文本',
    whyItMatters: '屏幕阅读器无法在没有替代文本的情况下传达图片的含义。',
    howToFix: '为图片添加alt属性。如果是装饰性图片，使用alt=""。'
  },
  'rule/aria-role-valid': {
    description: '元素具有无效的ARIA角色',
    whyItMatters: '无效的ARIA角色会使辅助技术感到困惑。',
    howToFix: '使用WAI-ARIA规范中的有效ARIA角色。'
  },
  'rule/button-name': {
    description: '按钮缺少可访问名称',
    whyItMatters: '没有可访问名称的按钮对视障用户无法使用。',
    howToFix: '提供可见文本、aria-label、aria-labelledby或title。'
  },
  'rule/link-name': {
    description: '链接缺少可访问名称',
    whyItMatters: '没有可访问名称的链接对视障用户无法使用。',
    howToFix: '提供可见文本、aria-label或aria-labelledby。'
  },
  'rule/form-label': {
    description: '表单元素缺少标签',
    whyItMatters: '没有标签，表单输入对视障用户无法使用。',
    howToFix: '使用for属性关联<label>元素，或包裹input元素。'
  },
  'rule/html-lang-valid': {
    description: '文档缺少lang属性',
    whyItMatters: '没有lang属性，屏幕阅读器会使用错误的语音配置。',
    howToFix: '为<html>元素添加有效的语言代码lang属性。'
  },
  'rule/meta-viewport': {
    description: '元视口禁用缩放',
    whyItMatters: '禁用缩放使低视力用户无法放大内容。',
    howToFix: '从视口元标签中删除user-scalable=no，或设置maximum-scale >= 2。'
  },
  'rule/duplicate-id': {
    description: '发现重复的ID属性',
    whyItMatters: '重复的ID会破坏标签关联和ARIA引用。',
    howToFix: '确保文档中所有id属性都是唯一的。'
  },
  'rule/heading-order': {
    description: '标题级别跳跃',
    whyItMatters: '跳过标题级别会破坏文档大纲。',
    howToFix: '按顺序使用标题，不要跳过级别。'
  },
  'rule/skip-link': {
    description: '缺少跳过导航链接',
    whyItMatters: '没有跳过链接，键盘用户必须通过所有导航项进行Tab键切换。',
    howToFix: '添加一个跳过导航链接作为第一个可聚焦元素。'
  },
  'rule/focus-visible': {
    description: '缺少焦点指示器',
    whyItMatters: '没有可见的焦点指示器，键盘用户无法看到哪个元素具有焦点。',
    howToFix: '确保所有交互元素都有可见的焦点样式。'
  },
  'rule/landmark-main': {
    description: '缺少主要地标',
    whyItMatters: '没有主要地标，屏幕阅读器用户无法轻松导航到主要内容。',
    howToFix: '为主要内容容器添加role="main"或使用<main>元素。'
  }
};

const japaneseMessages = {
  'rule/img-alt-missing': {
    description: '画像に代替テキストがありません',
    whyItMatters: '代替テキストがないと、スクリーンリーダーは画像のmeaning伝えることができません。',
    howToFix: '画像にalt属性を追加してください。装飾的な場合はalt=""を使用してください。'
  },
  'rule/aria-role-valid': {
    description: '要素に無効なARIAロールがあります',
    whyItMatters: '無効なARIAロールは支援技術を混乱させます。',
    howToFix: 'WAI-ARIA仕様の有効なARIAロールを使用してください。'
  },
  'rule/button-name': {
    description: 'ボタンにアクセシブルな名前がありません',
    whyItMatters: 'アクセシブルな名前がないボタンはスクリーンリーダーユーザーには使えません。',
    howToFix: '表示されるテキスト、aria-label、aria-labelledby、またはtitleを提供してください。'
  },
  'rule/link-name': {
    description: 'リンクにアクセシブルな名前がありません',
    whyItMatters: 'アクセシブルな名前がないリンクはスクリーンリーダーユーザーには使えません。',
    howToFix: '表示されるテキスト、aria-label、またはaria-labelledbyを提供してください。'
  },
  'rule/form-label': {
    description: 'フォーム要素にラベルがありません',
    whyItMatters: 'ラベルがないと、フォーム入力はスクリーンリーダーユーザーには使えません。',
    howToFix: 'for属性を使用して<label>要素を関連付けるか、inputをラップしてください。'
  },
  'rule/html-lang-valid': {
    description: 'ドキュメントにlang属性がありません',
    whyItMatters: 'lang属性がない場合、スクリーンリーダーは間違った音声プロファイルを使用します。',
    howToFix: '<html>要素に有効な言語コードのlang属性を追加してください。'
  },
  'rule/meta-viewport': {
    description: 'メタViewportがズームを無効にしています',
    whyItMatters: 'ズームを無効にすると、弱視のユーザーがコンテンツを拡大できなくなります。',
    howToFix: 'ビューポートメタタグからuser-scalable=noを削除するか、maximum-scale >= 2を設定してください。'
  },
  'rule/duplicate-id': {
    description: '重複したID属性が見つかりました',
    whyItMatters: '重複したIDはラベル関連付けとARIA参照を壊します。',
    howToFix: 'ドキュメント内のすべてのid属性が一意であることを確認してください。'
  },
  'rule/heading-order': {
    description: '見出しレベルが飛んでいます',
    whyItMatters: '見出しレベルを飛ぶとドキュメントアウトラインが壊れます。',
    howToFix: 'レベルを飛ばさずに順番に見出しを使用してください。'
  },
  'rule/skip-link': {
    description: 'スキップナビゲートリンクがありません',
    whyItMatters: 'スキップリンクがないと、キーボードユーザーはすべてのナビゲーションを通過する必要があります。',
    howToFix: '最初のフォーカス可能要素としてスキップナビゲートリンクを追加してください。'
  },
  'rule/focus-visible': {
    description: 'フォーカスインジケーターがありません',
    whyItMatters: '可視フォーカスインジケーターがないと、キーボードユーザーはどの要素がフォーカスされているか見えません。',
    howToFix: 'すべてのインタラクティブな要素に可視フォーカススタイルがあることを確認してください。'
  },
  'rule/landmark-main': {
    description: 'メインランドマークがありません',
    whyItMatters: 'メインランドマークがないと、スクリーンリーダーユーザーはメインコンテンツに移動できません。',
    howToFix: 'メインコンテンツコンテナにrole="main"を追加するか、<main>要素を使用してください。'
  }
};

export function loadAllTranslations(): void {
  localizationManager.loadMessages('es', spanishMessages);
  localizationManager.loadMessages('fr', frenchMessages);
  localizationManager.loadMessages('de', germanMessages);
  localizationManager.loadMessages('zh', chineseMessages);
  localizationManager.loadMessages('ja', japaneseMessages);
}

export { localizationManager, LocalizationManager };
