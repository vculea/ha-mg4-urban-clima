const e=globalThis,t=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),r=new WeakMap;let s=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const i=this.t;if(t&&void 0===e){const t=void 0!==i&&1===i.length;t&&(e=r.get(i)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(i,e))}return e}toString(){return this.cssText}};const a=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new s("string"==typeof e?e:e+"",void 0,i))(t)})(e):e,{is:n,defineProperty:o,getOwnPropertyDescriptor:c,getOwnPropertyNames:l,getOwnPropertySymbols:h,getPrototypeOf:d}=Object,u=globalThis,p=u.trustedTypes,g=p?p.emptyScript:"",_=u.reactiveElementPolyfillSupport,m=(e,t)=>e,y={toAttribute(e,t){switch(t){case Boolean:e=e?g:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},f=(e,t)=>!n(e,t),b={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:f};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let $=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=b){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),r=this.getPropertyDescriptor(e,i,t);void 0!==r&&o(this.prototype,e,r)}}static getPropertyDescriptor(e,t,i){const{get:r,set:s}=c(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){const a=r?.call(this);s?.call(this,t),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??b}static _$Ei(){if(this.hasOwnProperty(m("elementProperties")))return;const e=d(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(m("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(m("properties"))){const e=this.properties,t=[...l(e),...h(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(a(e))}else void 0!==e&&t.push(a(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((i,r)=>{if(t)i.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const t of r){const r=document.createElement("style"),s=e.litNonce;void 0!==s&&r.setAttribute("nonce",s),r.textContent=t.cssText,i.appendChild(r)}})(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,i);if(void 0!==r&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:y).toAttribute(t,i.type);this._$Em=e,null==s?this.removeAttribute(r):this.setAttribute(r,s),this._$Em=null}}_$AK(e,t){const i=this.constructor,r=i._$Eh.get(e);if(void 0!==r&&this._$Em!==r){const e=i.getPropertyOptions(r),s="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:y;this._$Em=r;const a=s.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,i,r=!1,s){if(void 0!==e){const a=this.constructor;if(!1===r&&(s=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??f)(s,t)||i.useDefault&&i.reflect&&s===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:r,wrapped:s},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==s||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,r=this[t];!0!==e||this._$AL.has(t)||void 0===r||this.C(t,void 0,i,r)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[m("elementProperties")]=new Map,$[m("finalized")]=new Map,_?.({ReactiveElement:$}),(u.reactiveElementVersions??=[]).push("2.1.2");const v=globalThis,w=e=>e,x=v.trustedTypes,k=x?x.createPolicy("lit-html",{createHTML:e=>e}):void 0,A="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,C="?"+E,S=`<${C}>`,P=document,N=()=>P.createComment(""),T=e=>null===e||"object"!=typeof e&&"function"!=typeof e,z=Array.isArray,D="[ \t\n\f\r]",M=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,R=/-->/g,U=/>/g,O=RegExp(`>|${D}(?:([^\\s"'>=/]+)(${D}*=${D}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),H=/'/g,j=/"/g,L=/^(?:script|style|textarea|title)$/i,F=(e=>(t,...i)=>({_$litType$:e,strings:t,values:i}))(1),W=Symbol.for("lit-noChange"),I=Symbol.for("lit-nothing"),B=new WeakMap,V=P.createTreeWalker(P,129);function q(e,t){if(!z(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==k?k.createHTML(t):t}const G=(e,t)=>{const i=e.length-1,r=[];let s,a=2===t?"<svg>":3===t?"<math>":"",n=M;for(let t=0;t<i;t++){const i=e[t];let o,c,l=-1,h=0;for(;h<i.length&&(n.lastIndex=h,c=n.exec(i),null!==c);)h=n.lastIndex,n===M?"!--"===c[1]?n=R:void 0!==c[1]?n=U:void 0!==c[2]?(L.test(c[2])&&(s=RegExp("</"+c[2],"g")),n=O):void 0!==c[3]&&(n=O):n===O?">"===c[0]?(n=s??M,l=-1):void 0===c[1]?l=-2:(l=n.lastIndex-c[2].length,o=c[1],n=void 0===c[3]?O:'"'===c[3]?j:H):n===j||n===H?n=O:n===R||n===U?n=M:(n=O,s=void 0);const d=n===O&&e[t+1].startsWith("/>")?" ":"";a+=n===M?i+S:l>=0?(r.push(o),i.slice(0,l)+A+i.slice(l)+E+d):i+E+(-2===l?t:d)}return[q(e,a+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),r]};class J{constructor({strings:e,_$litType$:t},i){let r;this.parts=[];let s=0,a=0;const n=e.length-1,o=this.parts,[c,l]=G(e,t);if(this.el=J.createElement(c,i),V.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(r=V.nextNode())&&o.length<n;){if(1===r.nodeType){if(r.hasAttributes())for(const e of r.getAttributeNames())if(e.endsWith(A)){const t=l[a++],i=r.getAttribute(e).split(E),n=/([.?@])?(.*)/.exec(t);o.push({type:1,index:s,name:n[2],strings:i,ctor:"."===n[1]?Y:"?"===n[1]?ee:"@"===n[1]?te:X}),r.removeAttribute(e)}else e.startsWith(E)&&(o.push({type:6,index:s}),r.removeAttribute(e));if(L.test(r.tagName)){const e=r.textContent.split(E),t=e.length-1;if(t>0){r.textContent=x?x.emptyScript:"";for(let i=0;i<t;i++)r.append(e[i],N()),V.nextNode(),o.push({type:2,index:++s});r.append(e[t],N())}}}else if(8===r.nodeType)if(r.data===C)o.push({type:2,index:s});else{let e=-1;for(;-1!==(e=r.data.indexOf(E,e+1));)o.push({type:7,index:s}),e+=E.length-1}s++}}static createElement(e,t){const i=P.createElement("template");return i.innerHTML=e,i}}function Z(e,t,i=e,r){if(t===W)return t;let s=void 0!==r?i._$Co?.[r]:i._$Cl;const a=T(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),void 0===a?s=void 0:(s=new a(e),s._$AT(e,i,r)),void 0!==r?(i._$Co??=[])[r]=s:i._$Cl=s),void 0!==s&&(t=Z(e,s._$AS(e,t.values),s,r)),t}class K{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,r=(e?.creationScope??P).importNode(t,!0);V.currentNode=r;let s=V.nextNode(),a=0,n=0,o=i[0];for(;void 0!==o;){if(a===o.index){let t;2===o.type?t=new Q(s,s.nextSibling,this,e):1===o.type?t=new o.ctor(s,o.name,o.strings,this,e):6===o.type&&(t=new ie(s,this,e)),this._$AV.push(t),o=i[++n]}a!==o?.index&&(s=V.nextNode(),a++)}return V.currentNode=P,r}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class Q{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,r){this.type=2,this._$AH=I,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Z(this,e,t),T(e)?e===I||null==e||""===e?(this._$AH!==I&&this._$AR(),this._$AH=I):e!==this._$AH&&e!==W&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>z(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==I&&T(this._$AH)?this._$AA.nextSibling.data=e:this.T(P.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,r="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=J.createElement(q(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(t);else{const e=new K(r,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=B.get(e.strings);return void 0===t&&B.set(e.strings,t=new J(e)),t}k(e){z(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,r=0;for(const s of e)r===t.length?t.push(i=new Q(this.O(N()),this.O(N()),this,this.options)):i=t[r],i._$AI(s),r++;r<t.length&&(this._$AR(i&&i._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=w(e).nextSibling;w(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class X{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,r,s){this.type=1,this._$AH=I,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=I}_$AI(e,t=this,i,r){const s=this.strings;let a=!1;if(void 0===s)e=Z(this,e,t,0),a=!T(e)||e!==this._$AH&&e!==W,a&&(this._$AH=e);else{const r=e;let n,o;for(e=s[0],n=0;n<s.length-1;n++)o=Z(this,r[i+n],t,n),o===W&&(o=this._$AH[n]),a||=!T(o)||o!==this._$AH[n],o===I?e=I:e!==I&&(e+=(o??"")+s[n+1]),this._$AH[n]=o}a&&!r&&this.j(e)}j(e){e===I?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Y extends X{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===I?void 0:e}}class ee extends X{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==I)}}class te extends X{constructor(e,t,i,r,s){super(e,t,i,r,s),this.type=5}_$AI(e,t=this){if((e=Z(this,e,t,0)??I)===W)return;const i=this._$AH,r=e===I&&i!==I||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,s=e!==I&&(i===I||r);r&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ie{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Z(this,e)}}const re=v.litHtmlPolyfillSupport;re?.(J,Q),(v.litHtmlVersions??=[]).push("3.3.3");const se=globalThis;let ae=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const r=i?.renderBefore??t;let s=r._$litPart$;if(void 0===s){const e=i?.renderBefore??null;r._$litPart$=s=new Q(t.insertBefore(N(),e),e,void 0,i??{})}return s._$AI(e),s})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};ae._$litElement$=!0,ae.finalized=!0,se.litElementHydrateSupport?.({LitElement:ae});const ne=se.litElementPolyfillSupport;ne?.({LitElement:ae}),(se.litElementVersions??=[]).push("4.2.2");const oe=1,ce=3,le=4;class he{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}}const de={},ue=(e=>(...t)=>({_$litDirective$:e,values:t}))(class extends he{constructor(e){if(super(e),e.type!==ce&&e.type!==oe&&e.type!==le)throw Error("The `live` directive is not allowed on child or event bindings");if(!(e=>void 0===e.strings)(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===W||t===I)return t;const i=e.element,r=e.name;if(e.type===ce){if(t===i[r])return W}else if(e.type===le){if(!!t===i.hasAttribute(r))return W}else if(e.type===oe&&i.getAttribute(r)===t+"")return W;return((e,t=de)=>{e._$AH=t})(e),t}}),pe={card_name:"MG4 Urban Clima",card_description:"Schedule climate runs for the MG4.",temperature:"Temperature",cancel:"Cancel",stop_climate:"Stop climate",state:{idle:"Idle",refreshing:"Refreshing car data",running:"Climate running"},interior:"Inside",exterior:"Outside",starts:"Starts used",until:"Ends by",temperature_range:"Allowed: {min}–{max} °C, step {step} °C.",problem_temperature:"Enter a temperature from {min} to {max} °C, in steps of {step} °C.",no_entity:"Pick the Session sensor of this integration.",not_found:"Entity not found: {entity}",editor_entity:"Session sensor",editor_title:"Title",weekly_title:"Weekly schedules",weekly_empty:"No weekly schedules yet.",schedule_options:"Also start",front_defrost:"Front defrost",front_defrost_hint:"Runs at the car's own 22 °C instead of the air conditioning, and only when the car is colder than the temperature.",rear_heater:"Rear window and mirrors",add_schedule:"Add schedule",edit_schedule:"Edit",delete_schedule:"Delete",days:"Days",weekdays:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],schedule_time:"Time",save_schedule:"Save schedule",problem_days:"Select at least one day.",problem_time:"Choose a time.",pending_target:"Next cycle: {temperature} °C",weekly_ready:"Weekly schedules active",weekly_paused:"Weekly schedules disabled",schedule_switch:"Weekly schedule",enable_schedule:"Enable schedule",disable_schedule:"Disable schedule",schedule_disabled:"Disabled",charging_title:"Charging",climate_title:"Climate",charging_empty:"Choose the charging entities in the card settings.",battery:"Battery",charging:"Charging",status_label:"Status",charging_status:"Charging status",charger_charging:"EV Charger Charging",current_limit:"EV Charger Current limit",grid_power:"EM4 Retea Power",range:"Range",editor_battery_soc:"Battery percentage",editor_battery_capacity:"Battery capacity",editor_battery_range:"Estimated range",editor_charging_eta:"Remaining charging time",editor_charging_target:"Target charge level",editor_charging_limit:"Charging current limit",editor_charging_status:"Charging status",ready_now:"Ready now",ready_at:"Ready at {time}",editor_charging_power:"Charging power",editor_charger_switch:"EV Charger Charging switch",editor_current_limit:"EV Charger Current limit",editor_grid_power:"EM4 Retea Power",refresh_data:"Update car data",editor_refresh_button:"Update vehicle data button"},ge={en:pe,ro:{card_name:"MG4 Urban Clima",card_description:"Programează porniri ale climatizării MG4.",temperature:"Temperatură",cancel:"Anulează",stop_climate:"Oprește climatizarea",state:{idle:"Inactiv",refreshing:"Se actualizează datele mașinii",running:"Climatizare pornită"},interior:"În interior",exterior:"În exterior",starts:"Porniri folosite",until:"Se încheie până la",temperature_range:"Permis: {min}–{max} °C, pas {step} °C.",problem_temperature:"Introdu o temperatură între {min} și {max} °C, în pași de {step} °C.",no_entity:"Alege senzorul Sesiune al acestei integrări.",not_found:"Entitate negăsită: {entity}",editor_entity:"Senzor sesiune",editor_title:"Titlu",weekly_title:"Programări săptămânale",weekly_empty:"Nu există programări săptămânale.",schedule_options:"Pornește și",front_defrost:"Dezaburire față",front_defrost_hint:"Rulează la cei 22 °C ai mașinii, în locul aerului condiționat, și doar când mașina este mai rece decât temperatura.",rear_heater:"Lunetă și oglinzi",add_schedule:"Adaugă programare",edit_schedule:"Editează",delete_schedule:"Șterge",days:"Zile",weekdays:["Lun","Mar","Mie","Joi","Vin","Sâm","Dum"],schedule_time:"Ora",save_schedule:"Salvează programarea",problem_days:"Selectează cel puțin o zi.",problem_time:"Alege ora.",pending_target:"Ciclul următor: {temperature} °C",weekly_ready:"Programări săptămânale active",weekly_paused:"Programări săptămânale dezactivate",schedule_switch:"Programare săptămânală",enable_schedule:"Activează programarea",disable_schedule:"Dezactivează programarea",schedule_disabled:"Dezactivată",charging_title:"Încărcare",climate_title:"Climatizare",charging_empty:"Alege entitățile de încărcare din setările cardului.",battery:"Baterie",charging:"Încărcare",status_label:"Stare",charging_status:"Stare încărcare",charger_charging:"EV Charger Charging",current_limit:"Limită curent EV Charger",grid_power:"EM4 Retea Power",range:"Autonomie",editor_battery_soc:"Procent baterie",editor_battery_capacity:"Capacitate baterie",editor_battery_range:"Autonomie estimată",editor_charging_eta:"Timp rămas încărcare",editor_charging_target:"Nivel țintă încărcare",editor_charging_limit:"Limită curent încărcare",editor_charging_status:"Stare încărcare",ready_now:"Gata acum",ready_at:"Gata la {time}",editor_charging_power:"Putere de încărcare",editor_charger_switch:"Comutator EV Charger Charging",editor_current_limit:"Limită curent EV Charger",editor_grid_power:"EM4 Retea Power",refresh_data:"Actualizează datele mașinii",editor_refresh_button:"Buton actualizare date vehicul"}};function _e(e){return ge[(e||"en").split("-")[0]]??pe}function me(e,t){return e.replace(/\{(\w+)\}/g,(e,i)=>String(t[i]??""))}const ye="mg4_urban_clima",fe="mg4-urban-clima-card";function be(e,t){if(!e)return{};const i=(t,i,r=[])=>{const s=Object.keys(e.states).filter(e=>e.startsWith(`${t}.`)),a=t=>`${t} ${e.states[t].attributes?.friendly_name??""}`.toLowerCase();for(const e of i){const t=s.find(t=>{const i=a(t);return i.includes(e)&&!r.some(e=>i.includes(e))});if(t)return t}};return{entity:t,battery_soc:i("sensor",["state_of_charge","battery percentage","battery_soc","soc"]),battery_capacity:i("sensor",["total battery capacity","battery capacity","battery_capacity","usable capacity"],["measured"]),battery_range:i("sensor",["electric range","battery range","battery_range"],["added","v2l","charging"]),charging_eta:i("sensor",["remaining charging time","remaining charge time","time to full"]),charging_target:i("sensor",["target soc","target state of charge","charge target"]),charging_status:i("sensor",["charging status","charge status","charger status"]),charging_limit:i("sensor",["charging current limit","charge current limit"]),charging_power:i("sensor",["charging power","charge power","charging_power"]),charger_switch:i("switch",["charger charging","charging switch","charge switch"]),current_limit:i("number",["charger current","current limit","charging current"]),grid_power:i("sensor",["retea power","grid power","network power","power grid"]),refresh_button:i("button",["update_vehicle_data","update vehicle data"])}}class $e extends ae{constructor(){super(...arguments),this._config={},this._error="",this._busy=!1,this._weeklyEditing=null,this._weeklyTime="",this._weeklyTemperature="21",this._weeklyDays=[],this._weeklyFrontDefrost=!1,this._weeklyRearHeater=!1}get hass(){return this._hass}set hass(e){const t=this._hass;if(this._hass=e,e&&!t){const t=be(e,this._config.entity),i=Object.fromEntries(Object.entries(this._config).filter(([,e])=>void 0!==e&&""!==e));this._config={...t,...i}}this.requestUpdate("hass",t)}static getConfigElement(){return document.createElement(`${fe}-editor`)}static getStubConfig(e){const t=Object.keys(e.states).find(t=>t.startsWith("sensor.")&&"weekly_schedules"in(e.states[t].attributes??{})&&"max_starts"in e.states[t].attributes);return be(e,t)}setConfig(e){this._config={...e}}getCardSize(){return 4}get _t(){return _e(this.hass?.locale?.language??this.hass?.language)}render(){const e=this._t,t=this._config.entity;if(!t)return this._message(e.no_entity);const i=this.hass?.states[t];if(!i)return this._message(me(e.not_found,{entity:t}));const r=i.attributes,s=r.min_temperature??17,a=r.max_temperature??33,n=r.temperature_step??1,o=Array.isArray(r.weekly_schedules)?r.weekly_schedules:[],c=o.some(e=>!1!==e.enabled),l=i.state,h=null!==r.interior_temperature&&void 0!==r.interior_temperature,d=null!==r.exterior_temperature&&void 0!==r.exterior_temperature,u=this.hass?.locale?.language??this.hass?.language,p=e=>e?this.hass?.states[e]:void 0,g=t=>{if(!t)return"";const i=p(t);if(!i)return me(e.not_found,{entity:t});const r=i.state,s=i.attributes.unit_of_measurement;return s?`${r}${"%"===s?"":` ${s}`}`:r},_=e=>{const t=p(e),i=t?.attributes.unit_of_measurement;return!t||i&&"%"!==i||!Number.isFinite(Number(t.state))?g(e):`${t.state} %`},m=g(this._config.battery_range),y=Number(p(this._config.battery_soc)?.state),f=Number(p(this._config.battery_capacity)?.state),b=Number.isFinite(f)&&f>0?f:53,$=Number.isFinite(y)?`${(y/100*b).toFixed(1)} / ${b.toFixed(1)} kWh`:"",v=p(this._config.charging_eta),w=v?.attributes.unit_of_measurement,x=Number(v?.state)*("h"===w?60:1),k=Number.isFinite(x)&&x<=0,A=Math.round(x),E="min"===w&&A>60?[`${Math.floor(A/60)} h`,A%60?A%60+" min":""].filter(Boolean).join(" "):g(this._config.charging_eta),C=Number.isFinite(x)&&x>0,S=C?new Date(Date.now()+6e4*x).toLocaleTimeString(u,{hour:"2-digit",minute:"2-digit"}):"",P=[E,_(this._config.charging_target)].filter(Boolean).join(" → "),N=p(this._config.charging_limit),T=N?`${N.state} A`:"",z=[this._config.battery_soc,this._config.battery_capacity,this._config.battery_range,this._config.charging_eta,this._config.charging_target,this._config.charging_status,this._config.charging_limit,this._config.charging_power,this._config.charger_switch,this._config.current_limit,this._config.grid_power].some(Boolean),D=p(this._config.current_limit),M=Number(D?.attributes.min),R=Number(D?.attributes.max),U=Number(D?.attributes.step),O=Number(D?.state),H=Number.isFinite(M)&&Number.isFinite(R)&&R>M,j=Number(p(this._config.grid_power)?.state),L=j>0?"grid-import":j<0?"grid-export":"",W=p(this._config.charger_switch),B=!W||["unknown","unavailable"].includes(W.state);return F`<ha-card .header=${this._config.title??e.card_name}>
      <div class="content">
        ${this._config.refresh_button?F`<div class="refresh-row">
              <button class="refresh-button" ?disabled=${this._busy} @click=${this._refreshCarData}>
                <ha-icon icon="mdi:refresh" aria-hidden="true"></ha-icon>
                <span>${e.refresh_data}</span>
              </button>
            </div>`:I}
        <details class="panel" open>
          <summary class="panel-heading">
            <ha-icon class="panel-icon" icon="mdi:ev-station" aria-hidden="true"></ha-icon>
            <span>${e.charging_title}</span>
            <ha-icon class="panel-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
          </summary>
          <div class="panel-content">
            ${z?I:F`<div class="detail">${e.charging_empty}</div>`}
            ${this._config.battery_soc||this._config.battery_capacity||this._config.battery_range?F`<div class="charge-row clickable"
                  @click=${e=>this._moreInfo(e,this._config.battery_soc??this._config.battery_capacity??this._config.battery_range)}>
                  <ha-icon class="charge-icon battery-icon" icon="mdi:battery" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${e.battery}</span>
                    ${$?F`<span class="detail">${$}</span>`:I}
                  </div>
                  <strong class="charge-value">
                    ${_(this._config.battery_soc)}
                    ${m?F` <span class="charge-secondary">~ ${m}</span>`:I}
                  </strong>
                </div>`:I}
            ${this._config.charging_eta?F`<div class="charge-row clickable ${C?"is-charging":""}"
                  @click=${e=>this._moreInfo(e,this._config.charging_eta)}>
                  <ha-icon class="charge-icon" icon="mdi:timer-sand" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${e.charging} ~</span>
                    ${k?F`<span class="detail">${e.ready_now}</span>`:S?F`<span class="detail">${me(e.ready_at,{time:S})}</span>`:I}
                  </div>
                  <strong class="charge-value">${P}</strong>
                </div>`:I}
            ${this._config.charging_status||this._config.charging_power?F`<div class="charge-row clickable"
                  @click=${e=>this._moreInfo(e,this._config.charging_power??this._config.charging_status)}>
                  <ha-icon class="charge-icon status-icon" icon="mdi:ev-station" aria-hidden="true"></ha-icon>
                  <div class="charge-label">
                    <span>${e.status_label}</span>
                    ${this._config.charging_status?F`<span class="detail">${g(this._config.charging_status)}${T?` / ${T}`:""}</span>`:I}
                  </div>
                  ${this._config.charging_power?F`<strong class="charge-value power-value">${g(this._config.charging_power)}</strong>`:I}
                </div>`:I}
            ${this._config.charger_switch?F`<div class="charge-row clickable"
                  @click=${e=>this._moreInfo(e,this._config.charger_switch)}>
                  <ha-icon class="charge-icon" icon="mdi:power-plug" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${e.charger_charging}</span>
                  <input class="charge-toggle" type="checkbox" role="switch"
                    aria-label=${e.charger_charging}
                    .checked=${ue("on"===W?.state)}
                    ?disabled=${this._busy||B}
                    @change=${e=>this._setCharging(this._config.charger_switch,e.target.checked)} />
                </div>`:I}
            ${this._config.current_limit?F`<div class="charge-row clickable"
                  @click=${e=>this._moreInfo(e,this._config.current_limit)}>
                  <ha-icon class="charge-icon" icon="mdi:current-ac" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${e.current_limit}</span>
                  ${D&&H?F`<input class="current-limit" type="range"
                        aria-label=${e.current_limit}
                        min=${M} max=${R}
                        step=${Number.isFinite(U)&&U>0?U:1}
                        .value=${ue(Number.isFinite(O)?String(O):"")}
                        ?disabled=${this._busy||!Number.isFinite(O)}
                        @change=${e=>this._setCurrentLimit(this._config.current_limit,Number(e.target.value))} />`:I}
                  <strong class="charge-value">${g(this._config.current_limit)}</strong>
                </div>`:I}
            ${this._config.grid_power?F`<div class="charge-row clickable"
                  @click=${e=>this._moreInfo(e,this._config.grid_power)}>
                  <ha-icon class="charge-icon" icon="mdi:transmission-tower" aria-hidden="true"></ha-icon>
                  <span class="charge-label">${e.grid_power}</span>
                  <strong class="charge-value ${L}">${g(this._config.grid_power)}</strong>
                </div>`:I}
          </div>
        </details>

        <details class="panel climate-panel" open>
          <summary class="panel-heading">
            <ha-icon class="panel-icon" icon="mdi:car-defrost-front" aria-hidden="true"></ha-icon>
            <span>${e.climate_title}</span>
            <ha-icon class="panel-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
          </summary>
          <div class="panel-content">
        ${h||d?F`<div class="temps">
              ${h?F`<span class="detail temp-item">
                    <ha-icon icon="mdi:car-seat" aria-hidden="true"></ha-icon>
                    <span>${e.interior}: ${r.interior_temperature} °C</span>
                  </span>`:I}
              ${d?F`<span class="detail temp-item">
                    <ha-icon icon="mdi:car" aria-hidden="true"></ha-icon>
                    <span>${e.exterior}: ${r.exterior_temperature} °C</span>
                  </span>`:I}
            </div>`:I}
        <div class="status-row">
          <div class="status status-${"idle"===l&&c?"armed":l}">
            ${"idle"===l&&o.length?c?e.weekly_ready:e.weekly_paused:e.state[l]??l}
          </div>
          ${"running"===l?F`<button class="icon-button stop-button" aria-label=${e.stop_climate}
                title=${e.stop_climate} ?disabled=${this._busy} @click=${this._cancel}>
                <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
              </button>`:I}
        </div>
        ${"running"===l?F`<div class="detail">
              ${e.starts}: ${r.starts??0}/${r.max_starts}
              ${r.deadline?F` · ${e.until} ${V=r.deadline,V?new Date(V).toLocaleString(u,{dateStyle:"short",timeStyle:"short"}):""} · ${e.temperature}: ${r.target_temperature} °C`:I}
            </div>`:I}
        ${null!=r.pending_temperature?F`<div class="detail">${me(e.pending_target,{temperature:r.pending_temperature})}</div>`:I}

        <section class="weekly">
          <div class="section-header">
            <strong>${e.weekly_title}</strong>
            <button class="icon-button add" aria-label=${e.add_schedule} title=${e.add_schedule}
              ?disabled=${this._busy} @click=${()=>this._editWeekly()}>
              <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
            </button>
          </div>
          ${o.length?F`<div class="schedule-list">
                ${o.map(t=>F`
                  <div class="schedule ${!1===t.enabled?"schedule-disabled":""}">
                    <div class="schedule-info">
                      <strong class="schedule-time">${t.time}</strong>
                      <span class="schedule-temp">${t.temperature} °C</span>
                      ${!1===t.enabled?F`<span class="schedule-badge">${e.schedule_disabled}</span>`:I}
                      ${t.front_defrost?F`<span class="schedule-badge">${e.front_defrost}</span>`:I}
                      ${t.rear_heater?F`<span class="schedule-badge">${e.rear_heater}</span>`:I}
                      <span class="detail schedule-days">${t.days.map(t=>e.weekdays[t]).join(" · ")}</span>
                    </div>
                    <div class="schedule-actions">
                      <input class="schedule-toggle" type="checkbox" role="switch"
                        aria-label=${`${e.schedule_switch} ${t.time}, ${t.days.map(t=>e.weekdays[t]).join(", ")}`}
                        title=${!1===t.enabled?e.enable_schedule:e.disable_schedule}
                        .checked=${ue(!1!==t.enabled)}
                        ?disabled=${this._busy}
                        @change=${e=>this._setWeeklyEnabled(t.id,e.target.checked)} />
                      <button class="icon-button" aria-label=${`${e.edit_schedule} ${t.time}`}
                        title=${e.edit_schedule} ?disabled=${this._busy}
                        @click=${()=>this._editWeekly(t)}>
                        <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
                      </button>
                      <button class="icon-button" aria-label=${`${e.delete_schedule} ${t.time}`}
                        title=${e.delete_schedule} ?disabled=${this._busy}
                        @click=${()=>this._deleteWeekly(t.id)}>
                        <ha-icon icon="mdi:delete" aria-hidden="true"></ha-icon>
                      </button>
                    </div>
                  </div>
                `)}
              </div>`:F`<div class="detail">${e.weekly_empty}</div>`}
          ${null!==this._weeklyEditing?F`<div class="schedule-editor">
                <div class="row">
                  <label><span>${e.schedule_time}</span>
                    <input type="time" .value=${this._weeklyTime}
                      ?disabled=${this._busy}
                      @input=${e=>{this._weeklyTime=e.target.value,this._error=""}} />
                  </label>
                  <label><span>${e.temperature}</span>
                    <input type="number" min=${s} max=${a} step=${n}
                      .value=${this._weeklyTemperature} ?disabled=${this._busy}
                      @input=${e=>{this._weeklyTemperature=e.target.value,this._error=""}} />
                    <span class="detail">${me(e.temperature_range,{min:s,max:a,step:n})}</span>
                  </label>
                </div>
                <div class="label">${e.days}</div>
                <div class="day-list">
                  ${e.weekdays.map((e,t)=>F`<button
                    class="day ${this._weeklyDays.includes(t)?"selected":""}"
                    aria-pressed=${this._weeklyDays.includes(t)}
                    ?disabled=${this._busy}
                    @click=${()=>this._toggleDay(t)}>${e}</button>`)}
                </div>
                ${r.front_defrost_available||r.rear_heater_available?F`<div class="label">${e.schedule_options}</div>
                    <div class="day-list">
                      ${r.front_defrost_available?F`<button class="day ${this._weeklyFrontDefrost?"selected":""}"
                            aria-pressed=${this._weeklyFrontDefrost} ?disabled=${this._busy}
                            @click=${()=>{this._weeklyFrontDefrost=!this._weeklyFrontDefrost,this._error=""}}>${e.front_defrost}</button>`:I}
                      ${r.rear_heater_available?F`<button class="day ${this._weeklyRearHeater?"selected":""}"
                            aria-pressed=${this._weeklyRearHeater} ?disabled=${this._busy}
                            @click=${()=>{this._weeklyRearHeater=!this._weeklyRearHeater,this._error=""}}>${e.rear_heater}</button>`:I}
                    </div>
                    ${this._weeklyFrontDefrost?F`<div class="detail">${e.front_defrost_hint}</div>`:I}`:I}
                <div class="buttons">
                  <button class="primary" ?disabled=${this._busy} @click=${this._saveWeekly}>${e.save_schedule}</button>
                  <button ?disabled=${this._busy} @click=${()=>{this._weeklyEditing=null,this._error=""}}>${e.cancel}</button>
                </div>
              </div>`:I}
          </div>
        </details>

        ${this._error?F`<div class="error" role="alert">${this._error}</div>`:I}

      </div>
    </ha-card>`;var V}_message(e){return F`<ha-card><div class="content">${e}</div></ha-card>`}_moreInfo(e,t){t&&!e.target.closest("input")&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}async _refreshCarData(){await this._callEntity("button","press",this._config.refresh_button??"")}async _cancel(){await this._call("cancel",{})}async _setCharging(e,t){await this._callEntity("switch",t?"turn_on":"turn_off",e)}async _setCurrentLimit(e,t){await this._callEntity("number","set_value",e,{value:t})}_editWeekly(e){this._weeklyEditing=e?.id??"",this._weeklyTime=e?.time??"",this._weeklyTemperature=String(e?.temperature??21),this._weeklyDays=[...e?.days??[]],this._weeklyFrontDefrost=e?.front_defrost??!1,this._weeklyRearHeater=e?.rear_heater??!1,this._error=""}_toggleDay(e){this._weeklyDays=this._weeklyDays.includes(e)?this._weeklyDays.filter(t=>t!==e):[...this._weeklyDays,e].sort((e,t)=>e-t),this._error=""}async _saveWeekly(){const e=this.hass?.states[this._config.entity??""]?.attributes;if(!e||null===this._weeklyEditing)return;const t=e.min_temperature??17,i=e.max_temperature??33,r=e.temperature_step??1;if(this._weeklyTime)if(this._weeklyDays.length)if(function(e,t,i,r){if(""===e.trim())return!1;const s=Number(e);if(!Number.isFinite(s)||s<t||s>i)return!1;if(r<=0)return!0;const a=(s-t)/r;return Math.abs(a-Math.round(a))<1e-9}(this._weeklyTemperature,t,i,r)){const t={time:this._weeklyTime,days:this._weeklyDays,temperature:Number(this._weeklyTemperature),front_defrost:Boolean(e.front_defrost_available)&&this._weeklyFrontDefrost,rear_heater:Boolean(e.rear_heater_available)&&this._weeklyRearHeater};this._weeklyEditing&&(t.schedule_id=this._weeklyEditing),await this._call("save_weekly_schedule",t)&&(this._weeklyEditing=null)}else this._error=me(this._t.problem_temperature,{min:t,max:i,step:r});else this._error=this._t.problem_days;else this._error=this._t.problem_time}async _deleteWeekly(e){await this._call("delete_weekly_schedule",{schedule_id:e})&&this._weeklyEditing===e&&(this._weeklyEditing=null)}async _setWeeklyEnabled(e,t){await this._call("set_weekly_schedule_enabled",{schedule_id:e,enabled:t})}async _call(e,t){return this._callEntity(ye,e,this._config.entity??"",t)}async _callEntity(e,t,i,r={}){if(!this.hass||!i)return!1;this._busy=!0,this._error="";try{return await this.hass.callService(e,t,r,{entity_id:i}),!0}catch(e){return this._error=e?.message??String(e),!1}finally{this._busy=!1}}}$e.properties={hass:{attribute:!1},_config:{state:!0},_error:{state:!0},_busy:{state:!0},_weeklyEditing:{state:!0},_weeklyTime:{state:!0},_weeklyTemperature:{state:!0},_weeklyDays:{state:!0},_weeklyFrontDefrost:{state:!0},_weeklyRearHeater:{state:!0}},$e.styles=((e,...t)=>{const r=1===e.length?e[0]:t.reduce((t,i,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[r+1],e[0]);return new s(r,e,i)})`
    .content {
      padding: 0 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .panel {
      overflow: hidden;
      border-bottom: 1px solid var(--divider-color);
    }
    .panel-heading {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 0;
      color: var(--primary-text-color);
      font-weight: 600;
      cursor: pointer;
      list-style: none;
    }
    .panel-heading::-webkit-details-marker {
      display: none;
    }
    .panel-icon {
      color: var(--primary-color);
      --mdc-icon-size: 22px;
    }
    .panel-chevron {
      width: 20px;
      height: 20px;
      margin-inline-start: auto;
      color: var(--secondary-text-color);
      --mdc-icon-size: 20px;
      transition: transform 0.18s ease;
    }
    .panel[open] .panel-chevron {
      transform: rotate(180deg);
    }
    .panel-content {
      display: flex;
      flex-direction: column;
      gap: 0;
      padding: 0 0 12px;
    }
    .charge-row {
      display: flex;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      padding: 4px 0;
    }
    .charge-row.clickable {
      cursor: pointer;
    }
    .charge-icon {
      flex: 0 0 26px;
      color: var(--primary-color);
      --mdc-icon-size: 26px;
    }
    .battery-icon,
    .status-icon,
    .is-charging .charge-icon,
    .is-charging .charge-value,
    .is-charging .charge-label > span:first-child {
      color: var(--success-color, #43a047);
    }
    .charge-label {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .charge-value {
      flex: 0 0 auto;
      color: var(--primary-text-color);
      font-size: 1.05em;
      font-weight: 400;
      text-align: end;
      overflow-wrap: anywhere;
    }
    .charge-secondary {
      font-weight: 400;
    }
    .power-value {
      color: var(--success-color, #43a047);
    }
    .grid-import {
      color: var(--error-color, #db4437);
    }
    .grid-export {
      color: var(--success-color, #43a047);
    }
    .charge-toggle {
      appearance: none;
      box-sizing: border-box;
      position: relative;
      flex: 0 0 46px;
      width: 46px;
      height: 26px;
      padding: 0;
      margin: 0;
      border: 2px solid var(--secondary-text-color, #757575);
      border-radius: 13px;
      background: transparent;
      cursor: pointer;
    }
    .charge-toggle::after {
      content: '';
      position: absolute;
      top: 4px;
      inset-inline-start: 4px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--secondary-text-color, #757575);
      transition: inset-inline-start 0.15s ease;
    }
    .charge-toggle:checked {
      border-color: var(--primary-color);
    }
    .charge-toggle:checked::after {
      inset-inline-start: calc(100% - 18px);
      background: var(--primary-color);
    }
    .charge-toggle:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .charge-toggle:focus-visible,
    .current-limit:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 3px;
    }
    .current-limit {
      flex: 1 1 100px;
      min-width: 80px;
      accent-color: var(--primary-color);
    }
    @media (prefers-reduced-motion: reduce) {
      .panel-chevron,
      .charge-toggle::after {
        transition: none;
      }
    }
    .status {
      font-size: 1.2em;
      font-weight: 500;
    }
    .status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .stop-button {
      flex: none;
      color: var(--error-color, #db4437);
      border-color: var(--error-color, #db4437);
    }
    .stop-button:focus-visible {
      outline: 2px solid var(--error-color, #db4437);
      outline-offset: 3px;
    }
    .status-armed {
      color: var(--primary-color);
    }
    .status-refreshing {
      color: var(--warning-color, #ef6c00);
    }
    .status-running::before {
      content: '';
      display: inline-block;
      width: 0.55em;
      height: 0.55em;
      margin-right: 0.5em;
      border-radius: 50%;
      background: var(--success-color, #43a047);
      vertical-align: 0.05em;
      animation: running-pulse 1.5s ease-in-out infinite;
    }
    @keyframes running-pulse {
      50% {
        opacity: 0.45;
        transform: scale(0.75);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .status-running::before {
        animation: none;
      }
    }
    .detail,
    .label {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .temps {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
    }
    .weekly {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .section-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .add {
      color: var(--primary-color);
    }
    .refresh-row {
      display: flex;
      justify-content: flex-end;
    }
    .refresh-button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--primary-color);
    }
    .refresh-button ha-icon {
      --mdc-icon-size: 20px;
    }
    .icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 8px;
    }
    .icon-button ha-icon {
      width: 20px;
      height: 20px;
      --mdc-icon-size: 20px;
    }
    .schedule-list {
      display: grid;
      gap: 8px;
    }
    .schedule {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
    }
    .schedule-info {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 12px;
      flex: 1 1 180px;
    }
    .schedule-time { font-size: 1.2em; }
    .schedule-temp { color: var(--primary-color); font-weight: 500; }
    .schedule-disabled .schedule-time,
    .schedule-disabled .schedule-temp { color: var(--secondary-text-color); }
    .schedule-badge {
      color: var(--secondary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 0.75em;
    }
    .schedule-days { flex-basis: 100%; }
    .schedule-actions, .day-list { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .schedule-toggle {
      appearance: none;
      box-sizing: border-box;
      position: relative;
      width: 44px;
      height: 24px;
      padding: 0;
      margin: 0 6px;
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      background: var(--secondary-text-color, #757575);
      cursor: pointer;
    }
    .schedule-toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      inset-inline-start: 2px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--text-primary-color, #fff);
      transition: inset-inline-start 0.15s ease;
    }
    .schedule-toggle:checked { background: var(--primary-color); border-color: var(--primary-color); }
    .schedule-toggle:checked::after { inset-inline-start: calc(100% - 20px); }
    .schedule-toggle:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) {
      .schedule-toggle::after { transition: none; }
    }
    .day { padding: 6px 10px; }
    .day.selected {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .schedule-editor {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 12px;
    }
    .temp-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .temp-item ha-icon {
      width: 18px;
      height: 18px;
      --mdc-icon-size: 18px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1 1 140px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    input {
      font: inherit;
      min-width: 0;
      padding: 8px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 4px;
    }
    input[type='range'] {
      padding: 0;
      border: 0;
      background: transparent;
    }
    .buttons {
      display: flex;
      gap: 8px;
    }
    button {
      font: inherit;
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled,
    input:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .error {
      color: var(--error-color);
    }
  `;class ve extends ae{constructor(){super(...arguments),this._config={}}get hass(){return this._hass}set hass(e){const t=this._hass;if(this._hass=e,e&&!t){const t=be(e,this._config.entity),i=Object.fromEntries(Object.entries(this._config).filter(([,e])=>void 0!==e&&""!==e));this._config={...t,...i}}this.requestUpdate("hass",t)}setConfig(e){this._config=e}render(){const e=_e(this.hass?.locale?.language??this.hass?.language),t={entity:e.editor_entity,title:e.editor_title,battery_soc:e.editor_battery_soc,battery_capacity:e.editor_battery_capacity,battery_range:e.editor_battery_range,charging_eta:e.editor_charging_eta,charging_target:e.editor_charging_target,charging_status:e.editor_charging_status,charging_limit:e.editor_charging_limit,charging_power:e.editor_charging_power,charger_switch:e.editor_charger_switch,current_limit:e.editor_current_limit,grid_power:e.editor_grid_power,refresh_button:e.editor_refresh_button},i=[{name:"entity",required:!0,selector:{entity:{filter:{integration:ye,domain:"sensor"}}}},{name:"title",selector:{text:{}}},{name:"battery_soc",selector:{entity:{filter:{domain:"sensor"}}}},{name:"battery_capacity",selector:{entity:{filter:{domain:"sensor"}}}},{name:"battery_range",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charging_eta",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charging_target",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charging_status",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charging_limit",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charging_power",selector:{entity:{filter:{domain:"sensor"}}}},{name:"charger_switch",selector:{entity:{filter:{domain:"switch"}}}},{name:"current_limit",selector:{entity:{filter:{domain:"number"}}}},{name:"grid_power",selector:{entity:{filter:{domain:"sensor"}}}},{name:"refresh_button",selector:{entity:{filter:{domain:"button"}}}}];return F`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${i}
      .computeLabel=${e=>t[e.name]??e.name}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e.detail.value},bubbles:!0,composed:!0}))}}ve.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get(fe)||customElements.define(fe,$e),customElements.get(`${fe}-editor`)||customElements.define(`${fe}-editor`,ve);const we=_e("en"),xe=window.customCards??=[];xe.some(e=>e.type===fe)||xe.push({type:fe,name:we.card_name,description:we.card_description,preview:!1});
