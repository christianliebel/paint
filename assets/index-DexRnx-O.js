(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:ee}=Object,te=globalThis,ne=te.trustedTypes,re=ne?ne.emptyScript:``,ie=te.reactiveElementPolyfillSupport,ae=(e,t)=>e,oe={toAttribute(e,t){switch(t){case Boolean:e=e?re:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},se=(e,t)=>!l(e,t),ce={attribute:!0,type:String,converter:oe,reflect:!1,useDefault:!1,hasChanged:se};Symbol.metadata??=Symbol(`metadata`),te.litPropertyMetadata??=new WeakMap;var le=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ce){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ce}static _$Ei(){if(this.hasOwnProperty(ae(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ae(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?oe:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?oe:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??se)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};le.elementStyles=[],le.shadowRootOptions={mode:`open`},le[ae(`elementProperties`)]=new Map,le[ae(`finalized`)]=new Map,ie?.({ReactiveElement:le}),(te.reactiveElementVersions??=[]).push(`2.1.0`);var ue=globalThis,de=ue.trustedTypes,fe=de?de.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,pe=`$lit$`,me=`lit$${Math.random().toFixed(9).slice(2)}$`,he=`?`+me,ge=`<${he}>`,_e=document,ve=()=>_e.createComment(``),ye=e=>e===null||typeof e!=`object`&&typeof e!=`function`,be=Array.isArray,xe=e=>be(e)||typeof e?.[Symbol.iterator]==`function`,Se=`[ 	
\f\r]`,Ce=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,we=/-->/g,Te=/>/g,Ee=RegExp(`>|${Se}(?:([^\\s"'>=/]+)(${Se}*=${Se}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),De=/'/g,Oe=/"/g,ke=/^(?:script|style|textarea|title)$/i,m=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),Ae=Symbol.for(`lit-noChange`),h=Symbol.for(`lit-nothing`),je=new WeakMap,Me=_e.createTreeWalker(_e,129);function Ne(e,t){if(!be(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return fe===void 0?t:fe.createHTML(t)}var Pe=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=Ce;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===Ce?c[1]===`!--`?o=we:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=Ee):(ke.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=Ee):o=Te:o===Ee?c[0]===`>`?(o=i??Ce,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?Ee:c[3]===`"`?Oe:De):o===Oe||o===De?o=Ee:o===we||o===Te?o=Ce:(o=Ee,i=void 0);let d=o===Ee&&e[t+1].startsWith(`/>`)?` `:``;a+=o===Ce?n+ge:l>=0?(r.push(s),n.slice(0,l)+pe+n.slice(l)+me+d):n+me+(l===-2?t:d)}return[Ne(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Fe=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Pe(t,n);if(this.el=e.createElement(l,r),Me.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Me.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(pe)){let t=u[o++],n=i.getAttribute(e).split(me),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Be:r[1]===`?`?Ve:r[1]===`@`?He:ze}),i.removeAttribute(e)}else e.startsWith(me)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(ke.test(i.tagName)){let e=i.textContent.split(me),t=e.length-1;if(t>0){i.textContent=de?de.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],ve()),Me.nextNode(),c.push({type:2,index:++a});i.append(e[t],ve())}}}else if(i.nodeType===8){if(i.data===he)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(me,e+1))!==-1;)c.push({type:7,index:a}),e+=me.length-1}}a++}}static createElement(e,t){let n=_e.createElement(`template`);return n.innerHTML=e,n}};function Ie(e,t,n=e,r){if(t===Ae)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ye(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=Ie(e,i._$AS(e,t.values),i,r)),t}var Le=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??_e).importNode(t,!0);Me.currentNode=r;let i=Me.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Re(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ue(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Me.nextNode(),a++)}return Me.currentNode=_e,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Re=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Ie(this,e,t),ye(e)?e===h||e==null||e===``?(this._$AH!==h&&this._$AR(),this._$AH=h):e!==this._$AH&&e!==Ae&&this._(e):e._$litType$===void 0?e.nodeType===void 0?xe(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==h&&ye(this._$AH)?this._$AA.nextSibling.data=e:this.T(_e.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Fe.createElement(Ne(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Le(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=je.get(e.strings);return t===void 0&&je.set(e.strings,t=new Fe(e)),t}k(t){be(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(ve()),this.O(ve()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},ze=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=h,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=h}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=Ie(this,e,t,0),a=!ye(e)||e!==this._$AH&&e!==Ae,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=Ie(this,r[n+o],t,o),s===Ae&&(s=this._$AH[o]),a||=!ye(s)||s!==this._$AH[o],s===h?e=h:e!==h&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Be=class extends ze{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===h?void 0:e}},Ve=class extends ze{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==h)}},He=class extends ze{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=Ie(this,e,t,0)??h)===Ae)return;let n=this._$AH,r=e===h&&n!==h||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==h&&(n===h||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ue=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){Ie(this,e)}},We={M:pe,P:me,A:he,C:1,L:Pe,R:Le,D:xe,V:Ie,I:Re,H:ze,N:Ve,U:He,B:Be,F:Ue};(0,ue.litHtmlPolyfillSupport)?.(Fe,Re),(ue.litHtmlVersions??=[]).push(`3.3.0`);var Ge=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Re(t.insertBefore(ve(),e),e,void 0,n??{})}return i._$AI(e),i},Ke=globalThis,g=class extends le{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ge(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Ae}};g._$litElement$=!0,g.finalized=!0,Ke.litElementHydrateSupport?.({LitElement:g}),(0,Ke.litElementPolyfillSupport)?.({LitElement:g}),(Ke.litElementVersions??=[]).push(`4.2.0`);var _=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},qe={attribute:!0,type:String,converter:oe,reflect:!1,hasChanged:se},Je=(e=qe,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function v(e){return(t,n)=>typeof n==`object`?Je(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function y(e){return v({...e,state:!0,attribute:!1})}var Ye=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function b(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Ye(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return Ye(n,r,{get(){return a(this)}})}}var Xe;function Ze(e){return(t,n)=>Ye(t,n,{get(){return(this.renderRoot??(Xe??=document.createDocumentFragment())).querySelectorAll(e)}})}function Qe(e,t,n){let r=e.indexOf(t),i=n>0?-1:e.length;return e[((r<0?i:r)+n+e.length)%e.length]}function $e({key:e,code:t}){return/^[a-z]$/i.test(e)?e.toLowerCase():/^Key([A-Z])$/.exec(t)?.[1].toLowerCase()}var et=`input, paint-button, a[href]`;function tt(e){return e.tagName!==`INPUT`||!e.disabled&&(e.type!==`radio`||!!e.checked)}function nt(e){let t=e;return t?.tagName===`INPUT`&&t.type===`text`}function rt(e,t){let n=Qe([...e?.querySelectorAll(et)??[]].filter(tt),e?.activeElement,t);n?.focus(),nt(n)&&n.select()}function it(e,t){return e.includes(t)?t:e[0]}function at(e){return[...e?.querySelectorAll(`paint-button`)??[]]}function ot(e,t=e?.activeElement){return it(at(e),t)}function st(e,t=e.activeElement){let n=ot(e,t);at(e).forEach(e=>e.toggleAttribute(`default`,e===n))}function ct(e){at(e).forEach(e=>e.toggleAttribute(`default`,!1))}function lt(e){let t=e?.activeElement;return t?.spaceHeld?t:void 0}function ut(e,t){let n=lt(e);return n!==void 0&&n!==t}function dt(e){return e===`Alt`||e===`AltGraph`}function ft({key:e,code:t}){return/^\d$/.test(e)?e:$e({key:e,code:t})??/^Digit(\d)$/.exec(t)?.[1]}function pt(e){return t=>{let n=ft(t);return n===void 0?void 0:e[n]}}function mt(e,t){return e.ctrlKey||e.metaKey?!1:e.altKey||!nt(t)}function ht(e){return e?.tagName===`PAINT-BUTTON`||e?.tagName===`A`}function gt(e){let t=lt(e);return t?.forgetSpace(),t?.click(),t!==void 0}function _t(e){e.preventDefault(),e.stopImmediatePropagation()}function vt(e,t,n){if(e.key===`Escape`)return _t(e),gt(t)&&n.afterPress?n.afterPress(n.cancel):n.cancel(),!0;let r=e.composedPath()[0];if(e.key===`Enter`)return ht(r)||(e.preventDefault(),ot(t)?.click()),!0;if(e.key===`Tab`){_t(e);let n=e.shiftKey?void 0:lt(t);return rt(t,e.shiftKey?-1:1),n?.click(),!0}return yt(e,t,r,n)}function yt(e,t,n,{mnemonic:r,afterPress:i}){if(!mt(e,n))return!1;let a=r?.(e);return a?(_t(e),e.altKey&&gt(t)&&i?i(a):a(),!0):(e.altKey&&ft(e)!==void 0&&lt(t)?.forgetSpace(),!1)}function bt(e){return e.some(({tagName:e,disabled:t})=>e===`PAINT-BUTTON`||e===`INPUT`&&!t)}function xt(e){let t=lt(e.currentTarget?.getRootNode?.());t?(e.preventDefault(),t.forgetSpace()):bt(e.composedPath())||e.preventDefault()}function St(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>e.shadowRoot?.querySelector(t)?.focus()))}function Ct(e,t){e.updateComplete.then(()=>e.shadowRoot?.querySelector(t)?.focus())}function wt(e,t,n){return e.find(e=>{let{x:r,y:i,width:a,height:o}=n(e);return t.x>=r&&t.x<r+a&&t.y>=i&&t.y<i+o})}function x(e=document){let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}function S(e){let t=e??void 0;for(;t;){if(t.localName===`paint-app`)return t.isConnected?t:null;t=t.getRootNode().host}return null}function Tt(e){let t=e.getRootNode();return!!e.shadowRoot?.activeElement||t.activeElement===e}function Et(e,t){let n=S(e);return!!t&&!(n&&Tt(n))&&t.localName!==`body`&&t.localName!==`html`&&S(t)!==n}var Dt={pageUsedLast:!1};function Ot(e,t){switch(t.kind){case`press`:case`focus`:return!t.app&&t.onBody?e:{active:t.app,pageUsedLast:!t.app};case`connect`:return!e.active&&!e.pageUsedLast&&t.onBody?{active:t.app,pageUsedLast:!1}:e;case`disconnect`:return e.active===t.app?{...e,active:void 0}:e}}var kt=Dt,At=new Set,jt=new Set,Mt=new WeakMap;function Nt(e){let t=kt.active;kt=Ot(kt,e),kt.active!==t&&jt.forEach(t=>t(e.kind))}function Pt(e){for(let t of e.composedPath()){let e=At.has(t)?t:Mt.get(t);if(e)return e}}var Ft=e=>!e||e===window||e===document||e===document.body||e===document.documentElement,It=()=>Ft(document.activeElement??void 0);function Lt(e){if(Tt(e))return;let t=x();Ft(t??void 0)||t.blur?.()}function Rt(e){return[...At].some(t=>{let n=t.getRootNode().host;for(;n&&n!==e;)n=n.getRootNode().host;return!!n})}function zt(e,t){let n=Pt(e),r=e.composedPath()[0];(n||!Rt(r))&&(Nt({kind:t,app:n,onBody:Ft(r)}),n&&t===`press`&&Lt(n))}var Bt=e=>zt(e,`press`),Vt=e=>zt(e,`focus`),Ht=e=>{let t=e.currentTarget;Nt({kind:`press`,app:t,onBody:!1}),Lt(t)},Ut=e=>Nt({kind:`focus`,app:e.currentTarget,onBody:!1}),Wt=e=>{let t=e.currentTarget,n=e.relatedTarget??void 0;Ft(n)||At.has(n)||Mt.has(n)||n.getRootNode().addEventListener(`focusin`,()=>{kt.active===t&&!Tt(t)&&Nt({kind:`focus`,app:void 0,onBody:!1})},{capture:!0,once:!0})};function Gt(e){At.size===0&&(window.addEventListener(`pointerdown`,Bt,!0),window.addEventListener(`focusin`,Vt,!0)),At.add(e),e.addEventListener(`pointerdown`,Ht,!0),e.addEventListener(`focusin`,Ut,!0),e.addEventListener(`focusout`,Wt,!0),Nt({kind:`connect`,app:e,onBody:It()})}function Kt(e){e.removeEventListener(`pointerdown`,Ht,!0),e.removeEventListener(`focusin`,Ut,!0),e.removeEventListener(`focusout`,Wt,!0),At.delete(e),At.size===0&&(window.removeEventListener(`pointerdown`,Bt,!0),window.removeEventListener(`focusin`,Vt,!0)),Nt({kind:`disconnect`,app:e})}function qt(){return kt.active?.isConnected?kt.active:void 0}function C(e){let t=S(e);return!!t&&t===kt.active}function Jt(e,t){let n=S(t);n&&Mt.set(e,n)}function Yt(e){return jt.add(e),()=>jt.delete(e)}var Xt=new Set([`Shift`,`Control`,`Meta`]);function Zt(e){return dt(e)||e===`F10`}function Qt({key:e,code:t,ctrlKey:n,metaKey:r}){return e===`Escape`||e===`Tab`?{state:`off`,takes:!0}:e===`ArrowDown`?{state:`off`,takes:!0,opensMenu:!0}:{state:`off`,takes:e.length===1&&t!==`Space`&&!n&&!r}}function $t(e,t){return Zt(t.key)?t.repeat?{state:e,takes:t.key===`F10`}:{state:e===`waiting`?`off`:`armed`,takes:e===`waiting`||t.key===`F10`}:Xt.has(t.key)?{state:e,takes:!1}:e===`waiting`?Qt(t):{state:`off`,takes:!1}}function en(e,{key:t},n=!1){return e!==`armed`||Xt.has(t)?e:Zt(t)&&!n?`waiting`:`off`}var tn=class{constructor(e,t){this.host=e,this.options=t,this.keyDownListener=e=>this.onKeyDown(e),this.keyUpListener=e=>this.onKeyUp(e),this.focusListener=()=>this.showDefaultButton(),this.pointerListener=()=>{this.altTap=`off`},this.windowBlurListener=()=>{this.altTap=`off`},this.altTap=`off`,this.blurListener=e=>this.showDefaultButton(e.relatedTarget),this.messages=0,this.afterMessages=[],this.actions={...this.options,afterPress:e=>this.afterPress(e)},e.addController(this)}get showsMessage(){return this.messages>0}async showMessage(e){this.messages++,this.showDefaultButton();try{return await e()}finally{this.messages--,this.showDefaultButton(),this.showsMessage||this.afterMessages.splice(0).forEach(e=>this.afterPress(e))}}hostConnected(){window.addEventListener(`keydown`,this.keyDownListener,!0),this.options.waitsAfterAlt!==!1&&(window.addEventListener(`keyup`,this.keyUpListener,!0),window.addEventListener(`blur`,this.windowBlurListener),this.host.renderRoot.addEventListener(`pointerdown`,this.pointerListener,!0)),this.host.renderRoot.addEventListener(`focusin`,this.focusListener),this.host.renderRoot.addEventListener(`focusout`,this.blurListener),this.stopFollowingActivity=Yt(e=>{e!==`press`&&!C(this.host)&&(this.altTap=`off`)}),this.showDefaultButton()}hostDisconnected(){this.afterMessages=[],this.altTap=`off`,window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),window.removeEventListener(`blur`,this.windowBlurListener),this.host.renderRoot.removeEventListener(`pointerdown`,this.pointerListener,!0),this.host.renderRoot.removeEventListener(`focusin`,this.focusListener),this.host.renderRoot.removeEventListener(`focusout`,this.blurListener),this.stopFollowingActivity?.()}hostUpdated(){this.showDefaultButton()}showDefaultButton(e){let t=this.host.shadowRoot;t&&(this.showsMessage?ct(t):st(t,e))}afterPress(e){this.host.isConnected&&(this.showsMessage?this.afterMessages.push(e):e())}onKeyDown(e){!C(this.host)||this.showsMessage||this.takesAltTapKey(e)||vt(e,this.host.shadowRoot,this.actions)||this.options.onOtherKey?.(e)}takesAltTapKey(e){if(this.options.waitsAfterAlt===!1)return!1;let t=$t(this.altTap,e);return this.altTap=t.state,t.takes&&(e.preventDefault(),e.stopImmediatePropagation()),t.opensMenu&&this.options.titleMenu?.open(),t.takes}onKeyUp(e){this.showsMessage||(this.altTap=en(this.altTap,e,this.options.titleMenu?.isOpen()))}},nn={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},rn=e=>(...t)=>({_$litDirective$:e,values:t}),an=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};function on(e,t){for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}var w=rn(class extends an{constructor(e){if(super(e),e.type!==nn.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;on(r,t)}return Ae}}),sn=2;function cn({x:e,y:t,width:n,height:r},i){let a=e*i-sn,o=t*i-sn,s=(e+n)*i-1+sn,c=(t+r)*i-1+sn,l=a+Math.ceil((s-a+1)/2),u=o+Math.ceil((c-o+1)/2);return{left:a,top:o,right:s,bottom:c,middle:{x:l,y:u},patternOffset:{x:pn(a,8),y:pn(o-1,8)},handles:[{x:a,y:o},{x:l,y:o},{x:s,y:o},{x:a,y:u},{x:s,y:u},{x:a,y:c},{x:l,y:c},{x:s,y:c}]}}function ln({horizontal:e,vertical:t}){return e===`middle`&&t===`middle`}function un({left:e,top:t,right:n,bottom:r,middle:i},a){let o=Math.floor(a.x),s=Math.floor(a.y);if(o<e-1||o>n+1||s<t-1||s>r+1)return;let c=fn(o,e,i.x,n),l=fn(s,t,i.y,r);return c===void 0||l===void 0?{horizontal:`middle`,vertical:`middle`}:{horizontal:[`left`,`middle`,`right`][c],vertical:[`top`,`middle`,`bottom`][l]}}function dn(e){let{horizontal:t,vertical:n}=e;return ln(e)?`move`:n===`middle`?`ew-resize`:t===`middle`?`ns-resize`:t===`left`==(n===`top`)?`nwse-resize`:`nesw-resize`}function fn(e,t,n,r){return e===t||e===t+1?0:Math.abs(e-r)<=1?2:Math.abs(e-n)<=1?1:void 0}function pn(e,t){return(e%t+t)%t}function mn({x:e,y:t},n){return{x:Math.min(Math.max(e,0),n.width-1),y:Math.min(Math.max(t,0),n.height-1)}}var hn={command:`move`,caption:`Move`,mnemonic:`M`},gn={command:`size`,caption:`Size`,mnemonic:`S`},_n={command:`close`,caption:`Close`,mnemonic:`C`,shortcut:`Alt+F4`,isDefault:!0};function vn(e,t){return[hn,...e?[gn]:[],...t?[_n]:[]]}function yn({x:e,y:t,height:n}){return{x:e,y:t+n}}function bn({code:e,altKey:t,ctrlKey:n,metaKey:r}){return e===`Space`&&t&&!n&&!r}function xn(e,t){return e===`key`&&t===`Escape`}var Sn=new Set([`Enter`,`ArrowDown`,`ArrowUp`]),Cn=new Set([`Shift`,`Control`]);function wn(e){return Sn.has(e)?`reopen`:Cn.has(e)?`wait`:`end`}var Tn={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}};function En(e){return{hold:e,following:!1}}function Dn(e,t,n){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`){let{point:r}=t,i=e.pointer;if(!e.following||!i)return{state:{...e,pointer:r}};let a=mn({x:e.hold.x+r.x-i.x,y:e.hold.y+r.y-i.y},n);return{state:{...e,hold:a,pointer:r}}}let{key:r}=t;if(r===`Enter`||r===`Escape`)return{state:e,end:r===`Enter`?`keep`:`restore`};let i=Tn[r];if(!i)return{state:e};let a=mn({x:e.hold.x+i.x*9,y:e.hold.y+i.y*9},n);return{state:{...e,hold:a,following:!0}}}function On(){return{handle:{horizontal:`middle`,vertical:`middle`},by:{x:0,y:0},mouseMoved:!1}}function kn(e,t){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`)return{state:An(e,t.point)};let{key:n}=t;if(n===`Enter`||n===`Escape`)return{state:e,end:n===`Enter`?`keep`:`restore`};let r=Tn[n];return r?{state:jn(e,r)}:{state:e}}function An(e,t){let n=e.pointer,{horizontal:r,vertical:i}=e.handle,a=n&&r!==`middle`?t.x-n.x:0,o=n&&i!==`middle`?t.y-n.y:0;return{...e,by:{x:e.by.x+a,y:e.by.y+o},mouseMoved:!0,pointer:t}}function jn(e,t){let{handle:n,by:r}=e;return t.x?n.horizontal===`middle`?{...e,handle:{...n,horizontal:t.x<0?`left`:`right`}}:{...e,by:{...r,x:r.x+t.x*9}}:n.vertical===`middle`?{...e,handle:{...n,vertical:t.y<0?`top`:`bottom`}}:{...e,by:{...r,y:r.y+t.y*9}}}function Mn({following:e}){return e?`default`:`move`}function Nn({handle:e,mouseMoved:t}){return e.horizontal!==`middle`||e.vertical!==`middle`?dn(e):t?`move`:`default`}function Pn({element:e}){return e?.scrollPosition??{x:0,y:0}}function Fn(e){let{element:t,magnifierSize:n}=e;if(t?.scrollOffset)return t.scrollOffset;let{x:r,y:i}=Pn(e);return{x:r*n,y:i*n}}function In(e){let{canvas:t,element:n}=e,r={width:t?.width??0,height:t?.height??0},i=n?.viewSize;if(!i)return{x:0,y:0,...r};let a=Pn(e),[o,s]=Ln(a.x,i.width,r.width),[c,l]=Ln(a.y,i.height,r.height);return{x:o,y:c,width:s,height:l}}function Ln(e,t,n){let r=Math.max(0,e-3),i=Math.min(n,e+t-3);return[r,Math.max(0,i-r)]}var Rn={width:120,height:120},zn={width:64,height:64},Bn=4,Vn=19,Hn={x:9,y:9};function Un({width:e,height:t}){return{width:e-12,height:t-12-16}}function Wn(e,t,n){let[r,i,a]=Gn(e.x,t.width,n.width),[o,s,c]=Gn(e.y,t.height,n.height);return{source:{x:r,y:o,width:a,height:c},target:{x:i,y:s}}}function Gn(e,t,n){let r=t<=n?0:Kn(e,t,n),i=Math.max(0,r),a=i-r;return[i,a,Math.min(t-i,n-a)]}function Kn(e,t,n){return Math.min(e>0?e:-3,t-n)}function qn(e,t,n){return e&&!Jn(e,n)?{...e}:{x:t.x+Hn.x,y:t.y+Hn.y,...Rn}}function Jn({x:e,y:t,width:n,height:r},i){return e+n<=0||t+r<=0||e>=i.width||t>=i.height}function Yn(e,t){let n=Math.floor(e.x),r=Math.floor(e.y);if(n<0||r<0||n>=t.width||r>=t.height)return;let[i,a]=[n<Bn,n>=t.width-Bn],[o,s]=[r<Bn,r>=t.height-Bn];if(!i&&!a&&!o&&!s)return;let c=e=>e?Bn:Vn,l=(e,t,n)=>Qn(e,t,c(n));return{horizontal:Xn[l(n,t.width,i||a)],vertical:Zn[l(r,t.height,o||s)]}}var Xn={start:`left`,middle:`middle`,end:`right`},Zn={start:`top`,middle:`middle`,end:`bottom`};function Qn(e,t,n){return e<n?`start`:e>=t-n?`end`:`middle`}function $n(e,{horizontal:t,vertical:n},r){let[i,a]=er(e.x,e.width,t,r.x,zn.width),[o,s]=er(e.y,e.height,n,r.y,zn.height);return{x:i,y:o,width:a,height:s}}function er(e,t,n,r,i){if(n===`left`||n===`top`){let n=Math.max(i,t-r);return[e+t-n,n]}return n===`right`||n===`bottom`?[e,Math.max(i,t+r)]:[e,t]}var{I:tr}=We,nr=e=>e.strings===void 0,rr={},ir=(e,t=rr)=>e._$AH=t,ar=rn(class extends an{constructor(){super(...arguments),this.key=h}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(ir(e),this.key=t),n}});function or(e,t){return e===0&&!t}var sr,cr=new Set;function lr(){return sr}function ur(e,t){let n=t?e:void 0;(t||sr===e)&&n!==sr&&(sr=n,dr())}function dr(){cr.forEach(e=>e())}function fr(e){return cr.add(e),()=>cr.delete(e)}var pr=new Set;function T(e){let t=e===void 0?void 0:S(e);return[...pr].some(n=>n.isConnected&&(e===void 0||S(n)===t))}function mr(e,t,n={}){let r=S(e)?.shadowRoot;return r?new Promise(e=>{let i=document.createElement(t);Object.entries(n).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,t=>{pr.delete(i),i.remove(),dr(),e(t.detail)}),r.appendChild(i),pr.add(i),dr()}):Promise.resolve(void 0)}function hr(e,t,n=null,r=``,i=`ok`){return mr(e,`paint-dialog-message-box`,{prompt:t,icon:n,title:r,layout:i})}var gr=16384,_r=67108864;function vr(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function yr(e){await hr(e,`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}var br=`paint.canvasSize`;function xr(e,t=E()){try{let e=JSON.parse(t?.getItem(`paint.canvasSize`)??``);if(wr(e)&&vr(e.width,e.height))return{width:e.width,height:e.height}}catch{}return e}function Sr(e=E()){let{width:t,height:n}=globalThis.screen;return xr({width:t,height:n},e)}function Cr({width:e,height:t},n=E()){try{n?.setItem(br,JSON.stringify({width:e,height:t}))}catch{}}function E(){try{return globalThis.localStorage??null}catch{return null}}function wr(e){return typeof e==`object`&&!!e&&`width`in e&&`height`in e&&typeof e.width==`number`&&typeof e.height==`number`}var Tr=`paint.showThumbnail`;function Er({magnifierSize:e,view:t}){return t.thumbnail&&e!==1}function Dr(e,t,n=E()){e.view.thumbnail=t;try{n?.setItem(Tr,JSON.stringify(t))}catch{}}function Or(e=E()){try{return e?.getItem(Tr)===`true`}catch{return!1}}function kr(e,t,n=E()){e.magnifierSize===1&&t!==1&&e.view.thumbnail&&Dr(e,!1,n)}var Ar={toolBox:[`left`,`right`],colorBox:[`bottom`,`top`]};function jr(e){return`${e}Place`}var Mr={toolBox:{docked:!0,side:`left`,offset:0},colorBox:{docked:!0,side:`bottom`,offset:0}};function Nr(e){return Ar.toolBox.includes(e)?`toolBox`:`colorBox`}var Pr={toolBox:{width:59,height:271},colorBox:{width:257,height:49}},Fr={left:3,top:19,right:3,bottom:3};function Ir(e){return e===`left`||e===`right`}function Lr(e,t,n){let r=Ir(e)?{x:0,y:n}:{x:n,y:0};return{x:t.x-1+r.x,y:t.y+1+r.y,...Pr[Nr(e)]}}function Rr({x:e,y:t,width:n,height:r}){return{x:e-Fr.left,y:t-Fr.top,width:n+Fr.left+Fr.right,height:r+Fr.top+Fr.bottom}}function zr(e,{x:t,y:n}){return e===`toolBox`?t>=1&&t<=56&&n>=1&&n<=271:t>=1&&t<=257&&n>=2&&n<=47}var Br={toolBox:1,colorBox:0};function Vr({bar:e,docks:t,place:n,pointer:r},i,a){let o={x:i.x-r.x,y:i.y-r.y},s,c,l=Ar[e];if(n.docked){let r=Lr(n.side,t[n.side].corner,n.offset);s={...r,x:r.x+o.x,y:r.y+o.y},c=Rr(s);let i={...r,y:r.y-Br[e]};if(!a&&Yr(s,i))return{box:s,docks:!0,side:n.side};l=l.filter(e=>e!==n.side)}else c={...Rr({x:0,y:0,...Pr[e]}),x:n.x+o.x,y:n.y+o.y},s={x:Math.min(c.x+Fr.left,i.x+1),y:Math.min(c.y+Fr.top,i.y+1),...Pr[e]};let u=l.find(e=>Hr(e,s,t[e]));return!a&&u?{box:s,docks:!0,side:u}:{box:c,docks:!1}}function Hr(e,t,{corner:n,room:r}){let i=Lr(e,n,0),a=t.y-i.y<r;if(e===`left`)return t.x<=i.x+2&&a;if(e===`right`)return t.x>=i.x-1&&t.x<=i.x+i.width&&a;if(e===`top`)return t.y<=i.y;let o=i.y+i.height-1;return t.y<=o+3&&t.y+t.height-1>=o+1}function Ur(e,t){if(!t.docks)return{docked:!1,x:t.box.x,y:t.box.y};let{box:n,side:r}=t,i=Lr(r,e[r].corner,0);return{docked:!0,side:r,offset:Wr(r,Ir(r)?n.y-i.y:n.x-i.x,e[r].room)}}function Wr(e,t,n){let r=Pr[Nr(e)],i=Ir(e)?r.height:r.width;return Math.max(0,Math.min(t,n-i))}var Gr={top:4,bottom:18},Kr={left:19,right:7},qr=8;function Jr({x:e,y:t,width:n,height:r},i){let a=i.width-1-(n-Kr.right),o=i.height-1-Gr.bottom;return{x:Math.max(qr-(n-Kr.left),Math.min(e,a)),y:Math.max(-Gr.top,Math.min(t,o)),width:n,height:r}}function Yr(e,t){return e.x<t.x+t.width&&t.x<e.x+e.width&&e.y<t.y+t.height&&t.y<e.y+e.height}function Xr(e,t,n,r){if(t.docked)return{...t,offset:Wr(t.side,t.offset,n)};let{x:i,y:a}=Jr({...Rr({x:0,y:0,...Pr[e]}),x:t.x,y:t.y},r);return{docked:!1,x:i,y:a}}var Zr=`paint.bars`,Qr=[`toolBox`,`colorBox`];function $r(e=E()){let t={};try{let n=JSON.parse(e?.getItem(`paint.bars`)??``);typeof n==`object`&&n&&(t=n)}catch{}let n={toolBox:!0,colorBox:!0,toolBoxPlace:Mr.toolBox,colorBoxPlace:Mr.colorBox};for(let e of Qr){let r=t[e],i=ni(e,t[jr(e)]);typeof r==`boolean`&&i&&(n[e]=r,n[jr(e)]=i)}return n}function ei({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r},i=E()){try{i?.setItem(Zr,JSON.stringify({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r}))}catch{}}function ti(e,t,n,r=E()){e.view[t]=n,ei(e.view,r)}function ni(e,t){if(typeof t!=`object`||!t)return;let{docked:n,side:r,offset:i,x:a,y:o}=t,s=Ar[e].find(e=>e===r);if(n===!0&&s&&ri(i)&&i>=0)return{docked:n,side:s,offset:i};if(n===!1&&ri(a)&&ri(o))return{docked:n,x:a,y:o}}function ri(e){return Number.isInteger(e)}function ii(e){return e.element?.drawingContext??e}var ai=2,oi=10,si=55;function ci(e){let t=Math.max(ai,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}var li=class{onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),si)}spray(e){let{airbrushSize:t,context:n}=ii(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=ci(t);for(let t=0;t<oi;t++){let t=i[Math.floor(Math.random()*i.length)];n.fillRect(e+t.x,r+t.y,1,1)}}}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.currentPosition={x:e,y:t},this.spray(n))}onPointerUp(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}onCancel(){return this.onPointerUp(),!1}};function D(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var ui=class{onPointerDown(e,t,n){this.onPointerMove(e,t,n)}onPointerMove(e,t,n){n.context&&(n.previewColor=this.pickColor(e,t,n.context),D(n.element))}onPointerUp(e,t,n,r){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n.context),n.previousEditingTool&&(n.tool=n.previousEditingTool),D(n.element))}onCancel(e){return e.previewColor!==null&&(e.previewColor=null,D(e.element)),!1}pickColor(e,t,n){let[r,i,a]=n.getImageData(e,t,1,1).data;return`rgb(${r} ${i} ${a})`}},di={primary:`#000000`,secondary:`#FFFFFF`},fi=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`);function pi(e){return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)}}var mi=/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;function hi(e){if(e.startsWith(`#`))return pi(e);let t=mi.exec(e);if(!t)throw Error(`Unknown color format.`);return{r:Number(t[1]),g:Number(t[2]),b:Number(t[3])}}var gi=`#000000.#090909.#121212.#1B1B1B.#252525.#2E2E2E.#373737.#3F3F3F.#494949.#525252.#5C5C5C.#656565.#6E6E6E.#777777.#FFFFFF.#FAFAFA.#F2F2F2.#D4D4D4.#C9C9C9.#BFBFBF.#B6B6B6.#9F9F9F.#808080.#ADADAD.#A4A4A4.#9B9B9B.#929292.#898989`.split(`.`),_i=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]],vi={16:[`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`],48:[`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`]};function yi(e){return Math.floor((Si(e)+1)/4)}function bi(e,t,n){let r=xi(t),i=xi(n),a=vi[e];return a?a[i][r]===`#`:_i[i][r]>=e}function xi(e){return(e%8+8)%8}function Si({r:e,g:t,b:n}){return(30*e+59*t+11*n)/100}function Ci({r:e,g:t,b:n}){return e+2*t+n>=508}function wi(e){for(let t=0;t<e.length;t+=4){let n=Ci({r:e[t],g:e[t+1],b:e[t+2]})?255:0;e[t]=e[t+1]=e[t+2]=n}}function Ti(e,t,{blackAndWhite:n}){if(!n||t!==1)return e;let r=Di(e);return r?Si(r)<=128?`#000000`:`#FFFFFF`:e}var Ei=/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;function Di(e){let t=Ei.exec(e);if(t){let[e,n,r]=t.slice(1).map(e=>Number.parseInt(e,16));return{r:e,g:n,b:r}}let n=mi.exec(e);if(n){let[e,t,r]=n.slice(1).map(Number);return{r:e,g:t,b:r}}}function Oi(e){let t=Di(e);return t?Ci(t)?`#FFFFFF`:`#000000`:e}function ki(e){return gi.map((t,n)=>{let r=e[n]??fi[n];return Ai(r,fi[n])?t:r})}function Ai(e,t){let n=Di(e),r=Di(t);return!!n&&!!r&&n.r===r.r&&n.g===r.g&&n.b===r.b}function ji(e,{blackAndWhite:t}){let n=Di(e)??{r:0,g:0,b:0};if(!t)return()=>n;let r=yi(n);return(e,t)=>bi(r,e,t)?Mi:Ni}var Mi={r:0,g:0,b:0},Ni={r:255,g:255,b:255};function Pi(e,t,n){let r=t-1,i=``;for(let a=n;a<t;a++)for(let o=n;o<t;o++)(o===0||a===0||o===r||a===r||bi(e,o,a))&&(i+=`M${o-n} ${a-n}h1v1h-1z`);return{path:i,size:t-n}}function Fi(e,t,{r:n,g:r,b:i}){for(let a=0;a<e.length;a+=4)e[a+3]>=128&&t.set([n,r,i,255],a)}function O(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function Ii(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r)),a=Math.max(Math.abs(n),Math.abs(r));if((i+a)*(i+a)<2*a*a)return Math.abs(n)>Math.abs(r)?{x:t.x,y:e.y}:{x:e.x,y:t.y};let o=Math.floor((i+a)/2);return{x:e.x+Math.sign(n)*o,y:e.y+Math.sign(r)*o}}function Li(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r));return{x:e.x+Math.sign(n)*i,y:e.y+Math.sign(r)*i}}function k(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),Ri(zi(t.x-e.x,r),zi(t.y-e.y,r),n)}function Ri(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function A(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function zi(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function Bi(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+Vi(a*e,s)}:{x:n.x+o*Vi(i*e,s),y:n.y+e});return c}function Vi(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}function Hi(e,t=`nonzero`){let n=new Map;return e.forEach((t,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-t.y);Ui(t,i).forEach((e,r)=>{let o=Math.min(t.y,i.y)+r,s=n.get(o)??[];s.push({x:e,direction:a}),n.set(o,s)})}),[...n].flatMap(([e,n])=>{let r=[...n].sort((e,t)=>e.x-t.x),i=0;return r.flatMap(({x:n,direction:a},o)=>{i+=a;let s=(o+1<r.length?r[o+1].x:n)-n;return(t===`evenodd`?i%2!=0:i!==0)&&s>0?[{x:n,y:e,width:s,height:1}]:[]})})}function Ui(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})}var Wi=5,j=16,Gi=[11.25,33.75,56.25,78.75],Ki=[7,8],qi=[11,12];function Ji(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:Hi(Xi(i,Yi(t)))}function Yi(e){if(e<=Wi){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(j/4).fill(e))}let t=Gi.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:Ki.includes(n)?e-r:e,y:qi.includes(n)?t-r:t}))}function Xi(e,t){if(e.length===1)return t.map(t=>Zi(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:$i(i,a)}}),r=(e,n,r)=>r.map(r=>Zi(e,t[(n+r+j)%j])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+j)%j,ee=f?Qi(p-1):Qi(p&&j-p-1).map(e=>-e);return[...u,...r(a,c+e,ee)]}),a=n[0],o=n[n.length-1],s=j/2,c=Qi(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}function Zi(e,t){return{x:e.x+t.x,y:e.y+t.y}}function Qi(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function $i(e,t){if(t<0||t===0&&e<0)return($i(-e,-t)+j/2)%j;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}var ea=2;function ta(e,t){return ra(e,t,!0)}function na(e,t){return ra(e,t,!1)}function ra(e,t,n){if(t>1)return Ji(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>Bi(r[t],e).map(e=>({...e,width:1,height:1})))}function ia(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=oa(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function aa(e){return[...ia(e),...ta(e,ea)]}function oa(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}var sa=500,ca=2,la=2,ua=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1}onPointerDown(e,t,n,r,i={x:e*n.magnifierSize,y:t*n.magnifierSize}){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=sa&&da(a.screenPosition,this.lastPress.screenPosition,ca);this.lastPress=a,this.hasDrawnOnPress=!1,this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}],this.color=r,D(n.element)),this.isSettingCorner=!0,this.drawPreview(n,this.getCorner(e,t,n)))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,this.getCorner(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingCorner)return this.hasDrawnOnPress;this.isSettingCorner=!1;let r=this.getCorner(e,t,n);this.corners.push(r);let i=la*n.lineWidth;return da(r,this.corners[0],i)?this.corners.length>2?this.close(n):(this.end(n),!1):(this.drawPreview(n),!1)}isDrawing(){return this.corners.length>0}onFinish(e){return this.close(e)}onCancel(e){return this.end(e).length>0}getCorner(e,t,{shiftKey:n}){let r={x:e,y:t},i=this.corners[this.corners.length-1];return n&&i?Ii(i,r):r}drawPreview(e,t){let{previewContext:n,canvas:r,element:i,lineWidth:a}=e;if(!n||!r||!this.color)return;let o=t?[...this.corners,t]:this.corners,s=o.map(({x:e})=>e),c=o.map(({y:e})=>e);Ri(Math.max(...s)-Math.min(...s)+2*a,Math.max(...c)-Math.min(...c)+2*a,i),O(n),n.fillStyle=Ti(this.color.stroke.value,a,e),fa(n,na(o,a))}end({previewContext:e,element:t}){let{corners:n}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isSettingCorner=!1,O(e),n.length>0&&(A(t),D(t)),n}close(e){let{color:t}=this,n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:a.stroke?(a.fill&&(r.fillStyle=t.fill.value,fa(r,ia(n))),r.fillStyle=Ti(t.stroke.value,o,e),fa(r,ta(n,o)),!0):(r.fillStyle=t.fill.value,fa(r,aa(n)),!0)}};function da(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function fa(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var pa=2;function ma(e,t,n,r=1/0){if(n>1)return _a(e,t,n,r).map(({outline:e})=>e);let i=wa(e,t,r);return i.map((e,t)=>{let n=Ta(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function ha(e,t,n,r=1/0){if(n>1)return _a(e,t,n,r).map(({interior:e})=>e);let i=wa(e,t,r);return i.map((e,t)=>{let n=Ta(i,t);return n?[n]:[]})}function ga(e,t,n=1/0){return _a(e,t,pa,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function _a(e,t,n,r){let i=ya(e-2*n,t-2*n,r-2*n);return ba(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(va),interior:[{left:a,right:Math.min(e.right,o)}].filter(va)}})}function va({left:e,right:t}){return e<=t}function ya(e,t,n){return n>0?ba(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}function ba(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=Ea(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=Sa(s,c):c&&(d=Ca(s));let f=xa(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function xa(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}function Sa(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}function Ca(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}function wa(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=Ea(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function Ta(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function Ea(e,t){let n=e>t,r=Da(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function Da(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&Oa(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=Oa(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}function Oa(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var ka=10;function Aa(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=Ma(n);return[...ja(a,r),...ja(Fa(i.x-r.x,i.y-r.y,n),r),...ja(a,i)]}function ja(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function Ma(e){let t=e>>1;return Na(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}function Na(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):ma(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function Pa(e){return Na(e+1)}function Fa(e,t,n){if(e===0&&t===0)return[];let r=Ia(e,t,n),i=n>>1;return ja(Math.abs(e)>t?Ba(e,t,n,r):Ra(e,t,r),{x:-i,y:-i})}function Ia(e,t,n){let r=Pa(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*La({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}function La(e,t,n){let r=Math.floor(ka*e.y*Math.abs(t)/n);return ka*e.x-Math.sign(t)*r}function Ra(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>za(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function za(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function Ba(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):Va(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}function Va(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function Ha(e,t,n){return n>1?Aa(e,t,n):Bi(e,t).map(e=>({...e,width:1,height:1}))}function Ua(e,t){for(let n of e)t.fillRect(n.x,n.y,n.width,n.height)}function Wa(e,t,n,r){Ua(Ha(e,t,n),r)}function Ga(e,t){let n=t.x-e.x,r=t.y-e.y;return r===0?`horizontal`:n===0?`vertical`:n>0==r>0?`falling`:`rising`}function Ka(e,t,n){let r=n.x-t.x,i=n.y-t.y,a=Math.min(Math.abs(r),Math.abs(i));switch(e){case`horizontal`:return{x:n.x,y:t.y};case`vertical`:return{x:t.x,y:n.y};case`falling`:return r<0&&i<0?{x:t.x-a,y:t.y-a}:{x:t.x+a,y:t.y+a};case`rising`:return r<0&&i>0?{x:t.x-a,y:t.y+a}:{x:t.x+a,y:t.y-a}}}var qa=class{constructor(){this.isLockedByShift=!1,this.from={x:0,y:0},this.to={x:0,y:0},this.pointer={x:0,y:0}}onPointerDown(e,t,n,r){this.color=r,this.from=this.to=this.pointer={x:e,y:t},this.lock=void 0,this.draw(n)}onPointerMove(e,t,n){e!==this.pointer.x||t!==this.pointer.y?(this.pointer={x:e,y:t},this.from=this.to,this.to=this.getTarget(this.pointer,n)):n.shiftKey||(this.lock=void 0),this.draw(n)}paint(e,t,{context:n}){n&&(n.fillStyle=t.stroke.value,Ua(e,n))}getTarget(e,{shiftKey:t}){return!this.isLockedByShift||!t?(this.lock=void 0,e):(this.lock??=Ga(this.to,e),Ka(this.lock,this.to,e))}draw(e){this.color&&this.paint(this.getStroke(this.from,this.to,e),this.color,e)}},Ja=class extends qa{constructor(...e){super(...e),this.isLockedByShift=!0}getStroke(e,t,{pencilSize:n}){return Ha(e,t,n)}paint(e,{stroke:t},n){let{context:r,pencilSize:i}=n;r&&(r.fillStyle=Ti(t.value,i,n),Ua(e,r))}};function Ya({data:e,width:t,height:n},r,i,{r:a,g:o,b:s}){if(r<0||i<0||r>=t||i>=n)return;let c=new Uint32Array(e.buffer,e.byteOffset,t*n),[l]=new Uint32Array(new Uint8Array([a,o,s,255]).buffer),u=i*t+r,d=c[u];if(d===l)return;let f=[u];for(let e=f.pop();e!==void 0;e=f.pop()){if(c[e]!==d)continue;let n=e-e%t,r=n+t-1,i=e;for(;i>n&&c[i-1]===d;)i--;let a=e;for(;a<r&&c[a+1]===d;)a++;c.fill(l,i,a+1),n>0&&f.push(...Xa(c,d,i-t,a-t)),r+1<c.length&&f.push(...Xa(c,d,i+t,a+t))}}function Xa(e,t,n,r){let i=[];for(let a=n;a<=r;a++)e[a]===t&&(a===n||e[a-1]!==t)&&i.push(a);return i}function Za({data:e,width:t,height:n},r,i,a){let o=new Uint8ClampedArray(e),s=4*(i*t+r),c={r:e[s]^1,g:e[s+1],b:e[s+2]};Ya({data:o,width:t,height:n},r,i,c);for(let n=0;n<e.length;n+=4)if(o[n]!==e[n]){let r=n/4,{r:i,g:o,b:s}=a(r%t,Math.floor(r/t));e[n]=i,e[n+1]=o,e[n+2]=s}}var Qa=class{onPointerDown(e,t,n,r){let{canvas:i,context:a,blackAndWhite:o}=n;if(i&&a){let s=a.getImageData(0,0,i.width,i.height);o?Za(s,e,t,ji(r.stroke.value,n)):Ya(s,e,t,hi(r.stroke.value)),a.putImageData(s,0,0)}}};function $a(e,t,{type:n,size:r}){if(n===`circle`||r===1)return Ha(e,t,r);let i=eo(n,r);return Hi(to([e,t].flatMap(({x:e,y:t})=>i.map(n=>({x:e+n.x,y:t+n.y})))))}function eo(e,t){let n=-(t>>1),r=n+t;switch(e){case`square`:return[{x:n,y:n},{x:r,y:n},{x:r,y:r},{x:n,y:r}];case`forward-diagonal`:return[{x:r-1,y:n},{x:r,y:n},{x:n,y:r},{x:n-1,y:r}];case`backward-diagonal`:return[{x:n,y:n},{x:n+1,y:n},{x:r+1,y:r},{x:r,y:r}];default:throw Error(`Unknown brush type.`)}}function to(e){let t=[...e].sort((e,t)=>e.x-t.x||e.y-t.y);return[...no(t),...no([...t].reverse())]}function no(e){let t=[];for(let n of e){for(;t.length>=2&&!ro(t[t.length-2],t[t.length-1],n);)t.pop();t.push(n)}return t.slice(0,-1)}function ro(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)>0}var io=class extends qa{onPointerHover(e,t,n,r){let{canvas:i,previewContext:a}=n;if(i&&a){O(a),a.fillStyle=r.stroke.value;let i={x:e,y:t};Ua(this.getStroke(i,i,n),a)}}getStroke(e,t,{brush:n}){return $a(e,t,n)}},ao=1/3;function oo(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?so([e,i,a,t]):[e,t];return r>1?Ji(o,r):o.slice(1).flatMap((e,t)=>Bi(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function so(e){if(co(e))return[fo(e[0]),fo(e[3])];let[t,n]=lo(e);return[...so(t).slice(0,-1),...so(n)]}function co([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*ao}function lo([e,t,n,r]){let i=uo(e,t),a=uo(t,n),o=uo(n,r),s=uo(i,a),c=uo(a,o),l=uo(s,c);return[[e,i,s,l],[l,c,o,r]]}function uo(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function fo({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var po=3,mo=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,this.getPoint(e,t,n))}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,this.getPoint(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;this.isSettingPoint=!1;let r=this.getPoint(e,t,n);if(this.points.push(r),this.points.length<po)return this.drawPreview(n,r),!1;let{start:i,points:a,color:o}=this;this.end(n);let{context:s,lineWidth:c}=n;return!s||!i||!o?!1:(s.fillStyle=Ti(o.stroke.value,c,n),ho(s,i,a,c),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}getPoint(e,t,{shiftKey:n}){let r={x:e,y:t};return n&&this.start&&this.points.length===0?Ii(this.start,r):r}drawPreview(e,t){let{previewContext:n,element:r,lineWidth:i}=e,{start:a,color:o}=this;n&&a&&o&&(k(a,t,r,!0),O(n),n.fillStyle=Ti(o.stroke.value,i,e),ho(n,a,this.isSettingPoint?[...this.points,t]:this.points,i))}end({previewContext:e,element:t}){let n=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,O(e),n&&A(t)}};function ho(e,t,[n,...r],i){for(let a of oo(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var go=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{element:n}){this.startPosition={x:e,y:t},k(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n,s=this.getEnd(e,t,n);i&&o&&this.draw(s,n,r,o),k(this.startPosition,s,a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n;if(i&&a){let i=this.getEnd(e,t,n);this.draw(i,n,r,a)}A(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?Li(this.startPosition,r):r}draw({x:e,y:t},n,r,i){O(n.previewContext);let a={left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)};this.drawShape(a,n,r,i)}},_o=class extends go{drawShape({left:e,top:t,width:n,height:r},i,a,o){let{fillStyle:s,lineWidth:c}=i;if(!s.stroke){o.fillStyle=a.fill.value,o.fillRect(e,t,n,r);return}if(c===1&&n===1&&r===1)return;let l=n-2*c,u=r-2*c;if(o.fillStyle=Ti(a.stroke.value,c,i),l<=0||u<=0){o.fillRect(e,t,n,r);return}let d=e+c,f=t+c;o.fillRect(e,t,n,c),o.fillRect(e,f+u,n,c),o.fillRect(e,f,c,u),o.fillRect(d+l,f,c,u),s.fill&&(o.fillStyle=a.fill.value,o.fillRect(d,f,l,u))}},vo=class extends go{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,t,n,r){let{width:i,height:a}=e,{fillStyle:o,lineWidth:s}=t;if(!o.stroke){let t=ga(i,a,this.cornerSize);this.drawRows(r,e,t,n.fill.value);return}if(o.fill){let t=ha(i,a,s,this.cornerSize);this.drawRows(r,e,t,n.fill.value)}let c=ma(i,a,s,this.cornerSize);this.drawRows(r,e,c,Ti(n.stroke.value,s,t))}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},yo=class extends vo{constructor(...e){super(...e),this.cornerSize=18}},bo=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,n,r){let{previewContext:i,context:a,element:o,lineWidth:s}=n;i&&a&&(this.startPosition={x:e,y:t},i.fillStyle=a.fillStyle=Ti(r.stroke.value,s,n),k(this.startPosition,{x:e,y:t},o,!0))}onPointerMove(e,t,n){let{previewContext:r,canvas:i,element:a,lineWidth:o}=n;if(i&&r){let i=this.getEnd(e,t,n);this.drawLine(i.x,i.y,r,r,o),k(this.startPosition,i,a,!0)}}onPointerUp(e,t,n){let{previewContext:r,context:i,canvas:a,element:o,lineWidth:s}=n;if(r&&i&&a){let a=this.getEnd(e,t,n);this.drawLine(a.x,a.y,i,r,s)}A(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?Ii(this.startPosition,r):r}drawLine(e,t,n,r,i){O(r),Wa(this.startPosition,{x:e,y:t},i,n)}};function xo(e,t,n){O(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])}var So=new WeakMap,Co=new WeakMap;function wo(e,t){let n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),`fillStyle`);if(!n?.get||!n.set)return;let r=n.set.bind(e),i=n.get.call(e);So.set(e,e=>{i=e,r(e)}),Object.defineProperty(e,"fillStyle",{configurable:!0,get:()=>i,set:n=>{i=n;let a=typeof n==`string`&&t()?To(e,n):void 0;r(a??n)}})}function To(e,t){let n=Di(t);if(!n)return;let r=yi(n),i=Co.get(e);return i||(i=new Map,Co.set(e,i)),i.has(r)||i.set(r,Eo(e,r)),i.get(r)??void 0}function Eo(e,t){let n=document.createElement(`canvas`);n.width=n.height=8;let r=n.getContext(`2d`);if(!r)return null;let i=r.createImageData(8,8);for(let e=0;e<8;e++)for(let n=0;n<8;n++){let r=bi(t,n,e)?0:255;i.data.set([r,r,r,255],4*(e*8+n))}return r.putImageData(i,0,0),e.createPattern(n,`repeat`)}function Do(e,t){let n=So.get(e);n?n(t):e.fillStyle=t}var Oo=2;function ko(e){let t=e.map(({x:e})=>e),n=e.map(({y:e})=>e),r=Math.min(...t)-1,i=Math.min(...n)-1,a=Math.max(...t)+2-r,o=Math.max(...n)+2-i;return{x:r,y:i,width:a,height:o,mask:Ao(e,a,o),path:e}}function Ao(e,t,n){let r=Math.min(...e.map(({x:e})=>e))-1,i=Math.min(...e.map(({y:e})=>e))-1,a=new Uint8Array(t*n);return Hi(e,`evenodd`).forEach(e=>{let o=e.y-i,s=Math.max(e.x-r,0),c=Math.min(e.x-r+e.width,t);o>=0&&o<n&&c>s&&a.fill(1,o*t+s,o*t+c)}),a}function jo(e,t){return na([e,t],Oo)}function Mo(e,t,n){return`#${[e,t,n].map(e=>(255-e).toString(16).padStart(2,`0`)).join(``)}`}function No(e,t,{canvas:n,context:r,previewContext:i}){if(!n||!r||!i)return;let a=jo(e,t).flatMap(e=>{let t=Math.max(e.x,0),r=Math.min(e.x+e.width,n.width);return e.y>=0&&e.y<n.height&&t<r?[{...e,x:t,width:r-t}]:[]});if(a.length===0)return;let o=Math.min(...a.map(({x:e})=>e)),s=Math.min(...a.map(({y:e})=>e)),c=Math.max(...a.map(({x:e,width:t})=>e+t)),l=Math.max(...a.map(({y:e})=>e+1)),{data:u}=r.getImageData(o,s,c-o,l-s);a.forEach(({x:e,y:t,width:n})=>{for(let r=e;r<e+n;r++){let e=4*((t-s)*(c-o)+r-o);Do(i,Mo(u[e],u[e+1],u[e+2])),i.fillRect(r,t,1,1)}})}function Po(e,t,n,r=!1){let i=Array.from({length:t},(e,t)=>t);if(t===e)return i;if(Math.abs(t-e)===1)return i.map(t=>Math.min(t,e-1));let a=Math.floor(e/2);if(t>e){let o=n===`columns`&&!r?Math.max(a-1,0):a;return i.map(n=>Math.floor((n*e+o)/t))}return i.map(r=>{let i=(r+1)*e-Math.floor(t/2),a=Math.floor(i/t);return i%t===0&&(n===`rows`||r===0)?a-1:a})}function Fo(e,{width:t,height:n}){let r=Io(e.map(({x:e})=>e),t),i=Io(e.map(({y:e})=>e),n);return r.map((e,t)=>({x:e,y:i[t]}))}function Io(e,t){let n=Math.max(...e)-Math.min(...e)+3,r=10*t/n,i=r>=10?Math.floor(r):Math.ceil(r);return e.map(e=>Math.floor((e*i+5)/10))}function Lo(e,t,n,r,i=!1){let a=e.createImageData(n,r);return Ro(zo(t),t.width,zo(a),n,i),a}function Ro(e,t,n,r,i=!1){let a=n.length/r,o=Po(t,r,`columns`,i),s=Po(e.length/t,a,`rows`);for(let i=0;i<a;i++){let a=s[i]*t;for(let t=0;t<r;t++)n[i*r+t]=e[a+o[t]]}}function zo({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function Bo(e,t){let{context:n,selection:r,colors:i}=e;n&&r&&!r.pixels&&(r.pixels=Jo(n,r,i.secondary),t||Yo(n,r,i.secondary))}function Vo(e,{x:t,y:n,width:r,height:i}){let{colors:a,context:o,drawOpaque:s,selection:c}=e;o&&c&&(Bo(e,!1),c.pixels&&(c.path&&(c.path=Fo(c.path,{width:r,height:i}),c.mask=Ao(c.path,r,i),c.leftOutWhite={secondary:a.secondary,drawOpaque:s}),c.pixels=Lo(o,c.pixels,r,i),Object.assign(c,{x:t,y:n,width:r,height:i})))}function Ho(e,t){e.colors.secondary=t,e.selection&&(e.selection.leftOutWhite=void 0)}function Uo(e){Xo(e)}function Wo(e){let{colors:t,drawOpaque:n,previewContext:r,selection:i}=e;if(!r||!i?.pixels)return;O(r);let{x:a,y:o,pixels:s,mask:c}=i;if(n&&!c){r.putImageData(s,a,o);return}let{width:l,height:u}=s,d=r.createImageData(l,u),f=Zo(i,t.secondary,n);for(let e=0;e<l*u;e++)if(!f(e)){let t=4*e;d.data.set(s.data.subarray(t,t+4),t)}r.putImageData(d,a,o)}function Go(e){let t=!!e.selection?.pixels;return t&&(Uo(e),O(e.previewContext)),e.selection=null,t}function Ko(e){let t=!!e.selection?.pixels;return t&&(O(e.previewContext),e.history?.revert()),e.selection=null,t}function qo(e){let{context:t,colors:n,previewContext:r,selection:i}=e;t&&i&&(i.pixels?O(r):Yo(t,i,n.secondary),e.selection=null)}function Jo(e,{x:t,y:n,width:r,height:i,mask:a},o){let s=e.getImageData(t,n,r,i);if(a){let{r:e,g:t,b:n}=hi(o);a.forEach((r,i)=>{r||s.data.set([e,t,n,255],4*i)})}return s}function Yo(e,{x:t,y:n,width:r,height:i,mask:a},o){if(e.fillStyle=o,!a)e.fillRect(t,n,r,i);else for(let o=0;o<i;o++){let i=0;for(;i<r;){let s=i;for(;i<r&&a[o*r+i];)i++;i>s&&e.fillRect(t+s,n+o,i-s,1),i++}}}function Xo({colors:e,context:t,drawOpaque:n,selection:r}){if(!t||!r?.pixels)return;let{x:i,y:a,pixels:o,mask:s}=r;if(n&&!s){t.putImageData(o,i,a);return}let c=Math.max(0,i),l=Math.max(0,a),u=Math.min(t.canvas.width,i+o.width)-c,d=Math.min(t.canvas.height,a+o.height)-l;if(u<=0||d<=0)return;let f=Zo(r,e.secondary,n),p=t.getImageData(c,l,u,d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=(l+e-a)*o.width+c+t-i,r=4*n;f(n)||p.data.set(o.data.subarray(r,r+4),4*(e*u+t))}t.putImageData(p,c,l)}function Zo(e,t,n){let{pixels:r,mask:i}=e,a=()=>!1,o=r&&!n?$o(r,t):a,s=r&&Qo(e,t,n)?$o(r,`#ffffff`):a;return e=>!!i&&!i[e]||o(4*e)||s(4*e)}function Qo(e,t,n){let r=e.leftOutWhite;if(!r)return!1;let i=hi(t),a=hi(r.secondary),o=r.drawOpaque===n&&i.r===a.r&&i.g===a.g&&i.b===a.b;return o||(e.leftOutWhite=void 0),o}function $o({data:e},t){let{r:n,g:r,b:i}=hi(t);return t=>e[t]===n&&e[t+1]===r&&e[t+2]===i}function es({x:e,y:t,width:n,height:r},i){let a=e*i,o=t*i,s=(e+n)*i-1,c=(t+r)*i-1,l=(e,t,n)=>({x:n,y:e,width:1,height:t-e+1}),u=e=>({x:a,y:e,width:s-a+1,height:1});return[u(o),u(c),l(o,c-1,a),l(o+1,c,s)].filter(e=>e.width>0&&e.height>0)}function ts(e){let{outline:t,lostOutline:n,leftOutline:r}=e??{};return t?n?[n,t]:[t]:r?[r]:[]}function ns({selection:e}){return e?.leftOutline?(e.leftOutline=void 0,!0):!1}var rs={horizontal:`middle`,vertical:`middle`};function is(e,t){return!!e&&Math.floor(e.x)===Math.floor(t.x)&&Math.floor(e.y)===Math.floor(t.y)}var as=class{constructor(){this.startPosition={x:0,y:0},this.scaledInDrag=!1,this.ctrlAtPress=!1,this.shiftAtPress=!1,this.scaledWhileHandleHeld=!1,this.opensMenu=!1,this.ignoresDrag=!1}onPointerDown(e,t,n,r,i){let a=this.onScreen(e,t,n,i);this.pressPosition=a,this.heldAt=a,this.scaledAt=void 0,this.grip=void 0,this.handle=void 0,this.scaledWhileHandleHeld=!1,this.dirtyBeforeMove=void 0,this.opensMenu=r?.stroke.key===`secondary`,this.ignoresDrag=!1;let{selection:o}=n;ns(n)&&D(n.element);let s=this.hit(n,a);if(o&&s&&this.opensMenu)this.ignoresDrag=!0,ln(s)&&this.requestMenu({x:e,y:t},!0,n);else if(o&&s){if(ln(s))this.grip={x:e-o.x,y:t-o.y},this.scaledInDrag=!1,this.ctrlAtPress=n.ctrlKey,this.shiftAtPress=n.shiftKey;else{this.handle=s;let{x:e,y:t,width:r,height:i}=o;this.handleBox={x:e,y:t,width:r,height:i},this.handleScroll=Fn(n)}}else this.beginArea(e,t),Go(n)&&n.history?.commit(),D(n.element)}onPointerMove(e,t,n,r,i){let{selection:a}=n,o=this.onScreen(e,t,n,i);if(!this.ignoresDrag){if((this.grip||this.handle)&&(this.heldAt=o),this.grip)is(this.scaledAt,o)||!a?.moving&&this.isAtPress(o)||this.moveSelection(e,t,n);else if(this.handle){let r=is(this.scaledAt??this.pressPosition,o);(a?.outline||!r)&&this.showStretch(e,t,n)}else this.dragArea(e,t,n)}}onPointerUp(e,t,n,r,i){let a=this.onScreen(e,t,n,i);if(this.ignoresDrag)return this.ignoresDrag=!1,!1;if(this.grip)return this.endMove(e,t,n,a),!1;if(this.handle)return this.endStretch(e,t,n,a),!1;let{element:o,previewContext:s}=n;O(s),A(o);let c=this.endArea(e,t,n);c&&(n.selection=c,D(o));let l=this.opensMenu&&this.getMenuPointAfterArea(n,e,t);l&&this.requestMenu(l,!1,n)}isDrawing(e){return!!e?.selection?.pixels}onFinish(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=Go(e);return t&&D(e.element),n}onCancel(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=Ko(e);return t&&D(e.element),n}onUndo(e){return e.selection?.pixels?(this.onFinish(e),e.history?.commit(),!1):this.onCancel(e)}onDragCancel(e,t){let{element:n,selection:r}=e;return this.ignoresDrag?(this.ignoresDrag=!1,!0):!this.handle||!r?(this.restoreDirty(e),!1):(this.handle=void 0,r.outline=void 0,t===`escape`?(r.leftOutline=r.lostOutline,this.lift(e,!1)):this.scaledWhileHandleHeld?(e.history?.revert(),r.pixels=void 0,Bo(e,!0)):this.lift(e,!0),r.lostOutline=void 0,A(n),D(n),!0)}restoreDirty({document:e}){this.dirtyBeforeMove!==void 0&&(e.dirty=this.dirtyBeforeMove,this.dirtyBeforeMove=void 0)}keepsDragOnEscape(e){return e}hidesPosition(e,t,n,r){if(this.handle)return!0;if(this.grip)return!n.selection?.moving;let i=this.onScreen(e,t,n,r);return!!this.hit(n,i)}getCursor(e,t,n,r){let i=this.grip?rs:this.handle,a=this.onScreen(e,t,n,r),o=i??this.hit(n,a);return o&&dn(o)}getMenuPointAfterArea(e,t,n){return{x:t,y:n}}requestMenu(e,t,{element:n}){this.opensMenu=!1,n?.dispatchEvent(new CustomEvent(`selection-menu`,{detail:{point:e,onPress:t}}))}beginArea(e,t){this.startPosition={x:e,y:t}}dragArea(e,t,n){let{element:r,previewContext:i}=n,a=this.getEndPosition(e,t,n);xo(this.startPosition,a,i),k(this.startPosition,a,r)}endArea(e,t,n){let r=this.startPosition,i=this.getEndPosition(e,t,n);if(i.x!==r.x&&i.y!==r.y)return{x:Math.min(r.x,i.x),y:Math.min(r.y,i.y),width:Math.abs(i.x-r.x)+1,height:Math.abs(i.y-r.y)+1}}moveSelection(e,t,n){let{element:r,selection:i}=n;if(!i||!this.grip)return;if(!i.moving){i.moving=!0;let e=this.leavesCopy();i.pixels?e&&Uo(n):(this.dirtyBeforeMove=n.document?.dirty,this.lift(n,e)),D(r)}let a=this.getScaleShift(i);i.x=e-this.grip.x-a.x,i.y=t-this.grip.y-a.y,this.scaledAt=void 0,this.leavesTrail()&&Uo(n),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}lift(e,t){e.selection?.pixels||e.history?.commit(),Bo(e,t)}leavesCopy(){return this.ctrlAtPress||this.shiftAtPress}leavesTrail(){return this.shiftAtPress}endMove(e,t,n,r){let{element:i,selection:a}=n,o=this.grip;!a||!o||(a.moving||e-o.x!==a.x||t-o.y!==a.y||!this.isAtPress(r))&&(is(this.scaledAt,r)||this.moveSelection(e,t,n),a.moving=!1,D(i)),this.grip=void 0}onScaleWhileHeld(e){let{selection:t}=e;return this.handle&&t?(this.lift(e,!1),t.lostOutline=t.outline??t.lostOutline,this.scaledWhileHandleHeld=!0,this.scaledAt=this.heldAt,t.outline=void 0,!0):this.grip?(this.scaledInDrag=!0,this.scaledAt=this.heldAt,!0):!1}getScaleShift({width:e,height:t}){return this.scaledInDrag?{x:Math.floor(e/2),y:Math.floor(t/2)}:{x:0,y:0}}showStretch(e,t,n){let{element:r,selection:i}=n;if(!i||!this.handle)return;let a=this.getStretchedBox(this.getHeldBox(i,n),this.handle,e,t);i.outline=a,r?.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Ri(a.width,a.height,r),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endStretch(e,t,n,r){let{element:i,selection:a}=n,o=this.handle;if(this.handle=void 0,!a||!o)return;let s=!!a.outline||this.scaledWhileHandleHeld||!this.isAtPress(r),c=this.getStretchedBox(this.getHeldBox(a,n),o,e,t),l=c.x===a.x&&c.y===a.y&&c.width===a.width&&c.height===a.height;a.outline=void 0,a.lostOutline=void 0,this.lift(n,!1),s&&!l&&Vo(n,c),A(i),D(i)}getHeldBox(e,t){let n=this.handleBox??e,r=this.handleScroll??{x:0,y:0},i=Fn(t),{magnifierSize:a}=t;return{...n,x:n.x+Math.round((i.x-r.x)/a),y:n.y+Math.round((i.y-r.y)/a)}}getStretchedBox({x:e,y:t,width:n,height:r},{horizontal:i,vertical:a},o,s){let c=e+n,l=t+r;return i===`right`?c=Math.max(o,e+1):i===`left`&&(e=Math.min(o,c-1)),a===`bottom`?l=Math.max(s,t+1):a===`top`&&(t=Math.min(s,l-1)),{x:e,y:t,width:c-e,height:l-t}}isAtPress(e){return is(this.pressPosition,e)}onScreen(e,t,{magnifierSize:n},r){return r??{x:e*n,y:t*n}}hit({magnifierSize:e,selection:t},n){if(t)return un(cn(t,e),n)}getEndPosition(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width-1,e)),y:Math.max(0,Math.min(n.height-1,t))}:{x:e,y:t}}};function os({x:e,y:t,width:n,height:r}){return{x:e+n-1,y:t+r-1}}function ss({x:e,y:t},{width:n,height:r},i){let a=e+n>i.width?e-n:e,o=t+r>i.height?i.height-r:t;return{x:Math.max(0,Math.min(a,i.width-n)),y:Math.max(0,o)}}var cs=class extends as{onFinish(e){return this.corners=void 0,super.onFinish(e)}onCancel(e){return this.corners=void 0,super.onCancel(e)}beginArea(e,t){this.corners=[{x:e,y:t}]}dragArea(e,t,n){let r=this.getPath(n);if(!r)return;let i=this.getCorner(e,t,n),a=ls(r,i);a&&No(a,i,n),k(r[0],i,n.element,!0)}endArea(e,t,n){let r=this.getPath(n);if(this.corners=void 0,r)return ls(r,this.getCorner(e,t,n)),ko(r)}getMenuPointAfterArea({selection:e}){return e?os(e):void 0}getPath({canvas:e}){let t=this.corners?.[0];return t&&(!e||t.x>=0&&t.y>=0&&t.x<e.width&&t.y<e.height)?this.corners:void 0}getCorner(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:{x:e,y:t}}};function ls(e,t){let n=e[e.length-1];if(t.x!==n.x||t.y!==n.y)return e.push(t),n}var us=class extends qa{onPointerHover(e,t,{canvas:n,element:r,eraserSize:i,colors:a}){if(!n)return;let o=e>0&&e<n.width&&t>0&&t<n.height,[s,c,l]=this.getFillRectArgs(e,t,i),u=o?{x:s,y:c,size:l,color:a.secondary}:void 0;r?.dispatchEvent(new CustomEvent(`tool-cursor`,{detail:u,bubbles:!0,composed:!0}))}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}getStroke(e,t,{eraserSize:n}){return $a(e,t,{type:`square`,size:n})}paint(e,{stroke:t,fill:n},r){let{context:i}=r;i&&(t.key===`primary`?(i.fillStyle=n.value,Ua(e,i)):fs(e,ji(n.value,r),ji(t.value,r),i))}},ds=64;function fs(e,t,n,r){let i=new Map;for(let t of ps(e,r.canvas)){let e=Math.floor(t.y/ds),n=i.get(e);n?n.push(t):i.set(e,[t])}for(let e of i.values())ms(e,t,n,r)}function ps(e,{width:t,height:n}){return e.flatMap(e=>{let r=Math.max(e.x,0),i=Math.min(e.x+e.width,t),a=Math.min(e.y+e.height,n),o=[];for(let t=Math.max(e.y,0);t<a&&r<i;t++)o.push({x:r,y:t,width:i-r,height:1});return o})}function ms(e,t,n,r){let i=Math.min(...e.map(({x:e})=>e)),a=Math.min(...e.map(({y:e})=>e)),o=Math.max(...e.map(e=>e.x+e.width))-i,s=Math.max(...e.map(({y:e})=>e))+1-a,c=r.getImageData(i,a,o,s),{data:l}=c;for(let r of e)for(let e=r.x;e<r.x+r.width;e++){let s=4*((r.y-a)*o+(e-i)),c=t(e,r.y);if(l[s]===c.r&&l[s+1]===c.g&&l[s+2]===c.b){let{r:t,g:i,b:a}=n(e,r.y);l[s]=t,l[s+1]=i,l[s+2]=a}}r.putImageData(c,i,a)}function hs(e){return((e+3)%8+8)%8<4}function gs(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=new Map,s=(e,t)=>{let n=`${e},${t}`;o.has(n)?o.delete(n):o.set(n,{x:e,y:t})};for(let e=n;e<r;e++)hs(e)&&(s(e,i),s(e,a));for(let e=i;e<=a;e++)hs(e)&&s(r,e);let[c,l]=[i+2,a-1];for(let e=Math.min(c,l+1);e<=Math.max(l,c-1);e++)hs(e)&&s(n,e);return[...o.values()]}function _s(e,t,n,r){if(!n||!r)return;O(r);let i=Math.min(e.x,t.x),a=Math.min(e.y,t.y),o=Math.abs(t.x-e.x)+1,s=Math.abs(t.y-e.y)+1,c=Math.max(s,2),l=[{x:i,y:a,width:o,height:1},{x:i,y:a+s-1,width:o,height:1},{x:i,y:a,width:1,height:c},{x:i+o-1,y:a,width:1,height:c}].map(e=>({...e,data:n.getImageData(e.x,e.y,e.width,e.height).data}));for(let n of gs(e,t)){let e=l.find(({x:e,y:t,width:r,height:i})=>vs(n,e,t,r,i)),{width:t,height:i}=r.canvas;if(e&&vs(n,0,0,t,i)){let t=4*(n.x-e.x+(n.y-e.y)*e.width),[i,a,o]=e.data.slice(t,t+3);Do(r,`rgb(${255-i} ${255-a} ${255-o})`),r.fillRect(n.x,n.y,1,1)}}}function vs({x:e,y:t},n,r,i,a){return e>=n&&t>=r&&e<n+i&&t<r+a}function ys(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}var bs={width:343,height:51},xs=55;function Ss({x:e,y:t},n){let{width:r,height:i}=bs;return n.x<e+r&&e<n.x+n.width&&n.y<t+i&&t<n.y+n.height}function Cs(e,t){let n={x:e.x,y:Math.max(0,e.y)};return Ss(n,t)?{x:n.x,y:t.y-xs}:n}var ws={x:79,y:45};function Ts({x:e,y:t},n){return e+bs.width<=0||e>=n.width||t>=n.height}function Es(e,t,n){let r={x:t.x+ws.x,y:t.y+ws.y},i=e.fontsWindow;e.fontsWindow=Cs(i&&!Ts(i,n)?i:r,{x:t.x+(e.x??0),y:t.y+(e.y??0),width:e.width??0,height:e.height??0})}function Ds(e,t,n,r,i){let a=i??{x:0,y:0,...r},[o,s]=Ms(e.x,Math.max(a.x,t.x),n.width,js(a.x+a.width,r.width)),[c,l]=Ms(e.y,Math.max(a.y,t.y),n.height,Os(r,a));return{x:o,y:c,width:s,height:l}}function Os(e,t){let n=t??{x:0,y:0,...e};return js(n.y+n.height,e.height)}function ks({y:e,height:t},n,r,i,a){let o=r*i;if(o<=t)return t;let s=t+Math.ceil((o-t)/i)*i;return e+s<=a?s:r>n&&r>1?void 0:t}function As(e,t,n){let r=n??{x:0,y:0,...t},i=(e,t,n,r)=>Math.max(t,Math.min(n,r,e));return{x:i(e.x,r.x,r.x+r.width,t.width-1),y:i(e.y,r.y,r.y+r.height,t.height-1)}}function js(e,t){return e>=t?t+1:e}function Ms(e,t,n,r){let i=Math.min(e,t),a=Math.max(Math.abs(t-e),n);return[i,Math.min(a,r-i)]}function Ns(e){let{active:t,x:n,y:r,width:i,height:a}=e;if(t&&n!==void 0&&r!==void 0&&i!==void 0&&a!==void 0)return{x:n,y:r,width:i,height:a}}function Ps(e,t){return e<t+3}function Fs({width:e,height:t},n,r,i){let a=!Ps(e,n)&&t>=r,o=i!==void 0&&i.width>=1&&i.height>=8;return a||o}function Is(e,t,n,r){let i=r??{x:0,y:0,...n},a=(e,t,n,r)=>Math.abs(Math.max(n,Math.min(n+r-1,t))-e);return{width:a(e.x,t.x,i.x,i.width),height:a(e.y,t.y,i.y,i.height)}}function Ls({y:e,height:t},n,r){return Math.max(t,Math.floor((r-e)/n)*n)}function Rs(e,t,n){let{x:r,y:i,width:a,height:o}=e,s=Math.floor(n.x/t),c=Math.floor(n.y/t);return s>=r&&s<r+a&&c>=i&&c<i+o?void 0:un(cn(e,t),n)}function zs(e){return ln(e)?`default`:dn(e)}function Bs(e,t,n){return{...e,x:Ws(e.x,e.width,t.x,n.x,n.x+n.width),y:Ws(e.y,e.height,t.y,n.y,n.y+n.height)}}var Vs=3;function Hs(e,{horizontal:t,vertical:n},r,i,a,o){let[s,c]=Gs(e.x,e.width,t,r.x,i.width,[a.x,Us(a.x+a.width,o.width)]),[l,u]=Gs(e.y,e.height,n,r.y,i.height,[a.y,Us(a.y+a.height,o.height)]);return{x:s,y:l,width:c,height:u}}function Us(e,t){return e<t?e-Vs:t}function Ws(e,t,n,r,i){let a=e+n;return n>0?Math.min(a,Math.max(e,i-t)):n<0?Math.max(a,Math.min(e,r)):e}function Gs(e,t,n,r,i,[a,o]){if(n===`left`||n===`top`){let n=e+t,o=Math.max(e+r,Math.min(e,a)),s=Math.min(o,n-i);return[s,n-s]}if(n===`right`||n===`bottom`){let n=Math.min(t+r,Math.max(t,o-e));return[e,Math.max(n,i)]}return[e,t]}function Ks(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}var qs=1e3,Js={ascent:.9,descent:.2};function Ys(e){return Math.round(e*4/3)+3}function Xs(e,t,n){let r=t+n;if(Number.isNaN(r)||r<.01)return Math.max(1,Math.floor(e));let i=r=>Math.round(t*r)+Math.round(n*r)<=e,a=Math.floor(e/(t+n))+1;for(;a>1&&!i(a)&&a-1<a;)a--;return Math.max(1,a)}function Zs({font:e,bold:t,italic:n},r){return`${n?`italic `:``}${t?`bold `:``}${r}px ${Ks(e)}`}function Qs(e,t){e.font=Zs(t,qs);let n=e.measureText(``),r=(n.fontBoundingBoxAscent??Js.ascent*qs)/qs,i=(n.fontBoundingBoxDescent??Js.descent*qs)/qs,a=Ys(t.size),o=Xs(a,r,i);return{font:Zs(t,o),pixels:o,pitch:a,baseline:Math.round(r*o)}}var $s={a:64,b:14,c:27,d:35,e:100,f:20,g:14,h:42,i:63,j:3,k:6,l:35,m:20,n:56,o:56,p:17,q:4,r:49,s:56,t:71,u:31,v:10,w:18,x:3,y:18,z:2," ":166};function ec(e,t){e.font=Qs(e,t).font;let n=Object.entries($s).reduce((t,[n,r])=>t+e.measureText(n).width*r,0);return Math.round(n/1e3)}function tc(e,t){return{width:5*ec(e,t),height:Qs(e,t).pitch}}var nc=class{onPointerDown(e,t,n,r,i){let a=Ns(n.text),o=a&&this.hitFrame(a,e,t,n,i);a&&o?this.boxDrag={handle:o,press:{x:e,y:t},box:a}:(this.press={x:e,y:t},k(this.press,this.press,n.element))}onPointerMove(e,t,n){if(this.boxDrag){this.dragBox(e,t,n);return}let{canvas:r,context:i,element:a,previewContext:o}=n;if(!this.press||!r)return;let s=In(n),c=As({x:e,y:t},r,s);_s(this.press,c,i,o),k(this.press,c,a)}onPointerUp(e,t,n){if(this.boxDrag)return this.dragBox(e,t,n),this.boxDrag=void 0,!1;let{canvas:r,element:i,previewContext:a,text:o}=n;O(a);let s=this.press;if(this.press=void 0,!s||!r||!a)return;let c=In(n),l=Ds(s,{x:e,y:t},tc(a,o),r,c),u=Is(s,{x:e,y:t},r,c);Object.assign(o,l,{active:!0,reach:u}),this.made={width:l.width,height:l.height};let d=r.getBoundingClientRect();Es(o,{x:d.left,y:d.top},{width:globalThis.innerWidth,height:globalThis.innerHeight}),ys(n),D(i)}onDragCancel({element:e,previewContext:t,text:n}){return this.boxDrag?(Object.assign(n,this.boxDrag.box),this.boxDrag=void 0,D(e),!0):(this.press=void 0,O(t),A(e),!0)}keepsDragOnOtherButton(){return!!this.boxDrag}getCursor(e,t,n,r){let i=Ns(n.text),a=this.boxDrag?.handle??(i&&this.hitFrame(i,e,t,n,r));return a&&zs(a)}hitFrame(e,t,n,{magnifierSize:r},i){return Rs(e,r,i??{x:t*r,y:n*r})}dragBox(e,t,n){let{element:r,text:i}=n,a=this.boxDrag;if(!a)return;let o={x:e-a.press.x,y:t-a.press.y},s=In(n),{width:c=a.box.width,height:l=a.box.height}=i,u=ln(a.handle)?Bs({...a.box,width:c,height:l},o,s):Hs(a.box,a.handle,o,this.made??a.box,s,n.canvas??s);Object.assign(i,u),D(r)}onFinish({element:e}){return e?.endText?.(),!1}};function rc({element:e}){return e?.isPointerHeld??!1}var ic=[1,2,4,6,8];function ac(e,t,n,r){let i=Math.min(n.width,Math.floor(t.width/r)),a=Math.min(n.height,Math.floor(t.height/r));return{x:oc(e.x,i,n.width),y:oc(e.y,a,n.height),width:i,height:a}}function oc(e,t,n){return Math.max(0,Math.min(n-t,e-Math.floor(t/2)))}function sc(e){return{x:e.x+1,y:e.y+1}}function cc(e,t){let n=e.magnifierSize;e.magnifierSize=t,kr(e,n),t!==1&&(e.previousMagnifierSize=t)}function lc({element:e},t){e?.dispatchEvent(new CustomEvent(`scroll-picture`,{detail:t,bubbles:!0,composed:!0}))}function uc(e){let t=e.magnifierSize;e.magnifierSize=1,kr(e,t),e.previousMagnifierSize=4,lc(e,{x:0,y:0})}var dc=class{onPointerHover(e,t,n){fc(n,rc(n)?void 0:this.getFrame({x:e,y:t},n))}onPointerDown(e,t,n){if(fc(n,void 0),n.magnifierSize!==1){cc(n,1),D(n.element);return}let r=this.getFrame({x:e,y:t},n);r&&(lc(n,sc(r)),cc(n,n.previousMagnifierSize),D(n.element))}onPointerUp(e,t,n){this.chooseToolBefore(n)}onDragCancel(e){return e.tool.instance===this&&this.chooseToolBefore(e),!0}chooseToolBefore(e){e.tool=e.previousEditingTool,D(e.element)}getFrame(e,{canvas:t,element:n,magnifierSize:r,previousMagnifierSize:i}){let a=n?.viewSize;if(!t||!a||r!==1)return;let{width:o,height:s}=t;return e.x>=0&&e.x<o&&e.y>=0&&e.y<s?ac(e,a,{width:o,height:s},i):void 0}};function fc({element:e},t){e?.dispatchEvent(new CustomEvent(`magnifier-frame`,{detail:t??null,bubbles:!0,composed:!0}))}var pc={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`,instance:new cs,cursor:`crosshair`},mc={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new as,cursor:`crosshair`},hc={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new us,cursor:`none`,size:`eraser`},gc={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new Qa},_c={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new ui},vc={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new dc,cursor:`zoom-in`},yc={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new Ja,size:`pencil`},bc={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new io,size:`brush`},xc={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new li,size:`airbrush`},Sc={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new nc,cursor:`crosshair`},Cc={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new bo,size:`line-width`},wc={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new mo,size:`line-width`},Tc={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new _o,size:`line-width`},Ec={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new ua,size:`line-width`},Dc={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new vo,size:`line-width`},Oc={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new yo,size:`line-width`},kc=[pc,mc,hc,gc,_c,vc,yc,bc,xc,Sc,Cc,wc,Tc,Ec,Dc,Oc];function Ac(e){return![pc,mc,Sc,_c,vc].includes(e)}var jc=`untitled`;function Mc(){return{lineWidth:1,colors:{...di},blackAndWhite:!1,palette:[...fi],selectedPaletteIndex:0,previewColor:null,drawOpaque:!0,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:yc,previousEditingTool:yc,shiftKey:!1,ctrlKey:!1,selection:null,view:{statusBar:!0,textToolbar:!1,thumbnail:Or(),...$r()},document:{title:jc,dirty:!1},text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null}}var M=Mc();function N(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Nc=new Set;function Pc(){return Nc.size>0}var P=class extends g{static get styles(){return o`
      :host {
        display: contents;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.showShortcuts=!1,this.highlight=-1,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e),this.pointerDownListener=e=>this.onPointerDown(e),this.resizeListener=()=>this.close(),this.addEventListener(`action-executed`,()=>this.close()),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`resize`,this.resizeListener),this.stopFollowingActivity=Yt(e=>{e!==`press`&&!C(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),Nc.delete(this),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`resize`,this.resizeListener),this.stopFollowingActivity?.()}willUpdate(e){e.has(`position`)&&(this.place=this.position)}render(){let e=this.place;if(!e)return m``;let t=m`<paint-menu
      ?hideShortcuts="${!this.showShortcuts}"
      .highlighted="${this.highlight}"
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${w({position:`fixed`,left:`${e.x}px`,top:`${e.y}px`})}"
    ></paint-menu>`;return m`${ar(this.position,t)}`}updated(e){this.position?Nc.add(this):Nc.delete(this),e.has(`position`)&&!this.position&&(this.previousFocus=null),this.keepOnScreen(),e.has(`position`)&&this.position&&this.takeFocus()}async takeFocus(){let{menu:e}=this;await e?.updateComplete,e?.isConnected&&(this.previousFocus=x(),e.takeFocus())}restoreFocus(){let e=this.previousFocus;this.previousFocus=null,this.menu?.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}async keepOnScreen(){let{menu:e}=this;await e?.updateComplete;let{position:t,place:n}=this;if(!e?.isConnected||!t||!n)return;let{width:r,height:i}=e.getBoundingClientRect(),a=ss(t,{width:r,height:i},{width:window.innerWidth,height:window.innerHeight});(a.x!==n.x||a.y!==n.y)&&(this.place=a)}onKeyDown(e){this.position&&this.menu&&C(this)&&(e.preventDefault(),e.stopImmediatePropagation(),this.menu.handleKey(e)&&this.close())}onPointerDown(e){this.position&&this.menu&&!e.composedPath().includes(this.menu)&&this.close()}close(){this.position&&(this.restoreFocus(),this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`close-context-menu`,{bubbles:!0,composed:!0})))}};N([v({attribute:!1})],P.prototype,`entries`,void 0),N([v({attribute:!1})],P.prototype,`drawingContext`,void 0),N([v()],P.prototype,`label`,void 0),N([v({type:Boolean})],P.prototype,`showShortcuts`,void 0),N([v({type:Number})],P.prototype,`highlight`,void 0),N([v({attribute:!1})],P.prototype,`position`,void 0),N([y()],P.prototype,`place`,void 0),N([b(`paint-menu`)],P.prototype,`menu`,void 0),P=N([_(`paint-context-menu`)],P);var Fc=e=>{let t=e.shadowRoot?.querySelector(`div.title-bar`)?.getBoundingClientRect()??new DOMRect;return{x:t.left,y:t.top,width:t.width,height:t.height}},Ic=class extends g{static get styles(){return o`
      :host {
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 2);
        pointer-events: none;
      }

      div.catcher {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        touch-action: none;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `}constructor(){super(),this.highlight=-1,this.opener=`pointer`,this.focusBefore=null,this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=Yt(e=>{e!==`press`&&!C(this)&&this.leave()})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.()}leave(){(this.moving||this.sizing)&&this.follow({type:`key`,key:`Escape`}),this.onMenuClosed(),this.waiting=void 0}render(){let e=this.target,t=e?this.getEntries(e):[];return m`${this.renderCatcher()}
      <paint-context-menu
        showShortcuts
        .label="${e?.caption??``}"
        .entries="${t}"
        .position="${this.menuPosition}"
        .highlight="${this.highlight}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderCatcher(){let{moving:e,sizing:t}=this;return!e&&!t?m``:m`<div
      class="catcher"
      style="${w({cursor:e?Mn(e.state):Nn(t.state)})}"
      @pointermove="${e=>this.follow({type:`move`,point:Lc(e)})}"
      @pointerdown="${e=>{e.preventDefault(),this.follow({type:`press`})}}"
      @contextmenu="${e=>e.preventDefault()}"
    ></div>`}getEntries(e){return vn(e.hasAttribute(`tool`)&&(e.hasAttribute(`sizable`)||e.hasAttribute(`bar`)),!e.closeDisabled).map(({command:t,caption:n,mnemonic:r,shortcut:i,isDefault:a})=>({caption:n,mnemonic:r,shortcut:i,isDefault:a,helpText:``,instance:{execute:()=>this.run(e,t)}}))}pressTitle(e){this.pressed=e}releaseTitle(e,t){let n=this.pressed===e;this.pressed=void 0,n&&this.open(e,t,`pointer`)}forgetPress(){this.pressed=void 0}isOpenFor(e){return!!this.menuPosition&&this.target===e}open(e,t,n){this.getRootNode().querySelector(`paint-menu-bar`)?.close(),this.waiting=void 0,this.target=e,this.opener=n,this.highlight=n===`key`?0:-1,this.focusBefore=x(),this.menuPosition={...t}}openByKey(e){this.open(e,yn(Fc(e)),`key`)}handleKey(e){if(this.moving||this.sizing)return this.follow({type:`key`,key:e.key}),!0;if(this.menuPosition){if((this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`))?.handleKey(e)){let t=this.target,n=xn(this.opener,e.key);this.onMenuClosed(),this.waiting=n?t:void 0}return!0}let t=this.waiting;if(t){let n=wn(e.key);return this.waiting=n===`wait`?t:void 0,t.isConnected&&n===`reopen`&&this.openByKey(t),t.isConnected}return!1}endWaiting(e){e!==2&&(this.waiting=void 0)}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.highlight=-1;let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}run(e,t){if(t===`close`)e.onClose();else if(t===`move`){let t=Fc(e),n={x:Math.floor(t.x+t.width/2),y:Math.floor(t.y+t.height/2)};this.moving={window:e,from:e.getPlace(),holdFrom:n,state:En(n)}}else this.sizing={window:e,from:e.sizer?.getBox(),state:On()}}follow(e){let{moving:t,sizing:n}=this,r={width:innerWidth,height:innerHeight};if(t){let{state:n,end:i}=Dn(t.state,e,r),{window:a,from:o,holdFrom:s}=t,c={x:o.x+n.hold.x-s.x,y:o.y+n.hold.y-s.y};a.setPlace(i===`restore`?o:c,!!i),this.moving=i?void 0:{...t,state:n}}else if(n){let{state:t,end:r}=kn(n.state,e);this.resize(n,t,r),this.sizing=r?void 0:{...n,state:t}}}resize({window:e,from:t},n,r){t&&e.sizer?.setBox(r===`restore`?t:$n(t,n.handle,n.by),!!r)}};N([y()],Ic.prototype,`menuPosition`,void 0),N([y()],Ic.prototype,`highlight`,void 0),N([y()],Ic.prototype,`moving`,void 0),N([y()],Ic.prototype,`sizing`,void 0),Ic=N([_(`paint-window-title-menu`)],Ic);var Lc=({clientX:e,clientY:t})=>({x:e,y:t}),Rc=[];function zc(e,t){let n=Rc.indexOf(e);n>=0&&Rc.splice(n,1),t&&Rc.push(e)}var Bc=new WeakMap,Vc;function Hc(e){let t=S(e)?.shadowRoot;if(!t)return;let n=Bc.get(t);return n?.isConnected||(n=document.createElement(`paint-window-title-menu`),t.prepend(n),Bc.set(t,n)),Vc=n,n}function Uc(){return Vc?.isConnected?Vc:void 0}function Wc(){let e=qt()?.shadowRoot,t=e?Bc.get(e):void 0;return t?.isConnected?t:void 0}var Gc;function Kc(e){Gc=e}addEventListener(`keydown`,e=>{let t=Wc()?.handleKey(e)??!1,n=[...Rc].reverse().find(C);!t&&bn(e)&&n&&!Gc?.(n)&&(Hc(n)?.openByKey(n),t=!0),t&&(e.preventDefault(),e.stopImmediatePropagation())},!0),addEventListener(`pointerdown`,e=>Uc()?.endWaiting(e.button),!0),addEventListener(`pointerup`,e=>{e.button===2&&Uc()?.forgetPress()});function qc(e){let t=S(e??null)?.shadowRoot;return!!e&&!!t&&!!Bc.get(t)?.isOpenFor(e)}function Jc(e){let t=()=>e.shadowRoot?.querySelector(`paint-window`)??void 0;return{open:()=>{let e=t();e&&Hc(e)?.openByKey(e)},isOpen:()=>qc(t())}}var Yc=class extends g{constructor(...e){super(...e),this.keys=new tn(this,{cancel:()=>this.onOK(),titleMenu:Jc(this)})}static get styles(){return o`
      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      .content {
        margin: 11px;
        display: grid;
        grid-template-columns: 67px 253px;
      }

      .info {
        margin-top: 6px;
      }

      .storage {
        display: grid;
        grid-template-columns: auto auto;
        grid-template-rows: auto auto;
      }

      paint-button {
        margin-right: 1px;
        float: right;
      }

      a {
        color: var(--button-text);
      }
    `}async firstUpdated(e){if(super.firstUpdated(e),St(this,`paint-button`),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return m`
      <paint-window caption="About Paint" close>
        <div class="content">
          <img src="assets/icon.png" width="32" height="32" alt="" />
          <div class="info">
            Paint<br />
            <a
              href="https://github.com/christianliebel/paint"
              target="_blank"
              rel="noopener noreferrer"
              >https://github.com/christianliebel/paint</a
            ><br />
            <a
              href="3rdpartylicenses.txt"
              target="_blank"
              rel="noopener noreferrer"
              >Made possible by third-party software</a
            ><br />
            <br />
            <br />
            This project is licensed under:<br />
            Apache 2.0
            <br />
            <br />
            <br />
            <paint-ruler></paint-ruler>
            <br />
            <div class="storage">
              <span>Storage Available to Paint:</span>
              <span>${this.getFreeMemoryInKB()} KB</span>
              <span>System Resources:</span>
              <span>${this.getFreeMemoryPercentage()}% Free</span>
            </div>
            <br />
            <paint-button tabindex="0" @click="${this.onOK}">OK</paint-button>
          </div>
        </div>
      </paint-window>
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};N([v({attribute:!1})],Yc.prototype,`totalFreeMemory`,void 0),N([v({attribute:!1})],Yc.prototype,`freeMemoryPercentage`,void 0),Yc=N([_(`paint-dialog-about`)],Yc);var Xc={inches:{width:9600,height:9600},cm:{width:3790,height:3800},pels:{width:100,height:100}};function Zc(e,t,n){if(t===`pels`)return`${e}`;let r=Xc[t][n],i=Math.trunc((e*2e4+r)/(2*r)),a=Math.trunc(i/100),o=i%100;return o===0?`${a}`:`${a}.${o}`}function Qc(e,t,n){let r=e.indexOf(`.`),i=r<0?0:$c(e.slice(r+1,r+3)),a=$c(e)*100+i;return Math.trunc(a*Xc[t][n]/1e4)}function $c(e){let t=/^[ \t\n\v\f\r]*([+-]?)(\d*)/.exec(e),n=t?.[2]??``,r=Number(n||`0`);return t?.[1]===`-`?-r:r}function el(e,t){return{unit:t,size:e,width:Zc(e.width,t,`width`),height:Zc(e.height,t,`height`),edited:!1}}function tl(e,t){return{...el(t,e.unit),edited:e.edited}}function nl(e,t,n){return{...e,[t]:n,edited:!0}}function rl(e){return e.edited?{width:Qc(e.width,e.unit,`width`),height:Qc(e.height,e.unit,`height`)}:e.size}function il(e,t){return t===e.unit?e:el(rl(e),t)}function al(e,t){return el(e.size,t)}function ol(e){return[`width`,`height`].find(t=>e[t].length>5)}function sl(e,t){return t!==e.unit&&e.edited?ol(e):void 0}function cl(e){return e.edited?2:1}function ll(e){return{...e,edited:!1}}var ul=`paint.attributesUnit`;function dl(e=E()){try{let t=e?.getItem(ul);if(t===`inches`||t===`cm`||t===`pels`)return t}catch{}return`pels`}function fl(e,t=E()){try{t?.setItem(ul,e)}catch{}}function pl(e){return{circleLeft:1,circleTop:1,textLeft:18,textTop:Math.ceil((e-13)/2),focusLeft:17}}var ml={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};function hl(e,t,n){let r=ml[e];return r===-1&&t===0||r===1&&t===n-1}function gl(e){return Math.ceil(e)+2}function _l(e,t){let n=t?e.indexOf(t):-1;return m`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var vl=e=>e??h;function yl(e){return{top:1,right:1,bottom:Math.max(0,e-4-1-13),left:1}}function bl(e,t,n,r){return e<2||t<2||e>=n-2||t>=r-2}function xl({key:e,ctrlKey:t,altKey:n,shiftKey:r,metaKey:i}){return t&&!n&&!r&&!i&&e.toLowerCase()===`a`}function Sl(e){let{left:t,top:n,width:r,height:i}=e.currentTarget.getBoundingClientRect();return bl(Math.floor(e.clientX-t),Math.floor(e.clientY-n),r,i)}function Cl(e){Sl(e)&&e.preventDefault()}function wl(e){e.currentTarget.toggleAttribute(`data-on-frame`,Sl(e))}function Tl(e){xl(e)&&e.preventDefault()}function El({name:e,value:t,className:n=``,label:r,disabled:i=!1,height:a=23,onInput:o}){let s=yl(a);return m`<input
    type="text"
    class="edit-control ${n}"
    name="${e}"
    aria-label="${vl(r)}"
    style="${w({height:`${a}px`,padding:`${s.top}px ${s.right}px ${s.bottom}px ${s.left}px`})}"
    .value="${t}"
    ?disabled="${i}"
    @input="${e=>o(e.target.value)}"
    @keydown="${Tl}"
    @mousedown="${Cl}"
    @pointermove="${wl}"
  />`}var Dl=o`
  .edit-control {
    box-sizing: border-box;
    margin: 0;
    border: 2px solid transparent;
    border-radius: 0;
    outline: none;
    appearance: none;
    opacity: 1;
    font: inherit;
    color: black;
    -webkit-text-fill-color: currentColor;
    caret-color: black;
    cursor: text;
    /*
     * The rings, the first layer on top: white right and below, dark grey
     * above and left, the light edge colour and black the same one pixel
     * further in (measured in Windows 95 Paint at True Color; a screen of
     * 256 colours shows the face colour for the light edge colour).
     */
    background:
      linear-gradient(var(--button-light), var(--button-light)) right 0 top 0 /
        1px 100%,
      linear-gradient(var(--button-light), var(--button-light)) left 0 bottom
        0 / 100% 1px,
      linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 /
        100% 1px,
      linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 1px
        100%,
      linear-gradient(var(--button-face-light), var(--button-face-light)) right
        1px top 0 / 1px 100%,
      linear-gradient(var(--button-face-light), var(--button-face-light)) left 0
        bottom 1px / 100% 1px,
      linear-gradient(var(--button-darker), var(--button-darker)) left 0 top
        1px / 100% 1px,
      linear-gradient(var(--button-darker), var(--button-darker)) left 1px top
        0 / 1px 100%,
      white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
  }

  .edit-control[data-on-frame] {
    cursor: default;
  }

  .edit-control::selection {
    color: var(--highlight-text);
    background-color: var(--highlight);
  }

  /*
   * A press on a disabled control lands on the dialog's face, which leaves
   * the focus where it is.
   */
  .edit-control:disabled {
    color: var(--disabled-text);
    background-color: var(--button-face);
    pointer-events: none;
  }
`,Ol=(e,t)=>{let n=e._$AN;if(n===void 0)return!1;for(let e of n)e._$AO?.(t,!1),Ol(e,t);return!0},kl=e=>{let t,n;do{if((t=e._$AM)===void 0)break;n=t._$AN,n.delete(e),e=t}while(n?.size===0)},Al=e=>{for(let t;t=e._$AM;e=t){let n=t._$AN;if(n===void 0)t._$AN=n=new Set;else if(n.has(e))break;n.add(e),Nl(t)}};function jl(e){this._$AN===void 0?this._$AM=e:(kl(this),this._$AM=e,Al(this))}function Ml(e,t=!1,n=0){let r=this._$AH,i=this._$AN;if(i!==void 0&&i.size!==0){if(t){if(Array.isArray(r))for(let e=n;e<r.length;e++)Ol(r[e],!1),kl(r[e]);else r!=null&&(Ol(r,!1),kl(r))}else Ol(this,e)}}var Nl=e=>{e.type==nn.CHILD&&(e._$AP??=Ml,e._$AQ??=jl)},Pl=class extends an{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,n){super._$AT(e,t,n),Al(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(Ol(this,e),kl(this))}setValue(e){if(nr(this._$Ct))this._$Ct._$AI(e,this);else{let t=[...this._$Ct._$AH];t[this._$Ci]=e,this._$Ct._$AI(t,this,0)}}disconnected(){}reconnected(){}},Fl=new WeakMap,Il=rn(class extends Pl{render(e){return h}update(e,[t]){let n=t!==this.G;return n&&this.G!==void 0&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),h}rt(e){if(this.isConnected||(e=void 0),typeof this.G==`function`){let t=this.ht??globalThis,n=Fl.get(t);n===void 0&&(n=new WeakMap,Fl.set(t,n)),n.get(this.G)!==void 0&&this.G.call(this.ht,void 0),n.set(this.G,e),e!==void 0&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return typeof this.G==`function`?Fl.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),Ll=new WeakSet;function Rl(e){e.button!==0&&e.preventDefault();let t=e.currentTarget;ut(t.getRootNode(),t)?Ll.add(t):Ll.delete(t)}function zl(e){(e.detail??0)>0&&Ll.has(e.currentTarget)&&e.preventDefault()}function Bl(e,t){let n=e.currentTarget;if(e.key===` `){n.parentElement?.toggleAttribute(`data-space-held`,!0);return}if(t)return;let r=[...n.getRootNode().querySelectorAll(`input[type="radio"]`)].filter(e=>e.name===n.name&&!e.disabled);hl(e.key,r.indexOf(n),r.length)&&e.preventDefault()}function Vl(e){e.currentTarget.parentElement?.removeAttribute(`data-space-held`)}function Hl({name:e,value:t,caption:n,mnemonic:r,checked:i,disabled:a=!1,height:o=16,className:s=``,label:c,goesRound:l=!0,onChange:u}){let d=pl(o);return m`<label
    class="option-button ${s}"
    style="${w({height:`${o}px`,"--circle-left":`${d.circleLeft}px`,"--circle-top":`${d.circleTop}px`,"--text-left":`${d.textLeft}px`,"--text-top":`${d.textTop}px`,"--focus-left":`${d.focusLeft}px`})}"
    ><input
      type="radio"
      name="${e}"
      value="${t??``}"
      aria-label="${vl(c)}"
      .checked="${i}"
      ?disabled="${a}"
      @change="${u}"
      @keydown="${e=>Bl(e,l)}"
      @keyup="${e=>e.key===` `&&Vl(e)}"
      @blur="${Vl}"
      @mousedown="${Rl}"
      @click="${zl}"
    /><svg class="circle" viewBox="0 0 12 12" aria-hidden="true">
      <path
        class="shadow"
        d="M4,0h4v1H4zM2,1h2v1H2zM8,1h2v1H8zM1,2h1v2H1zM0,4h1v4H0zM1,8h1v2H1z"
      />
      <path
        class="dark-shadow"
        d="M4,1h4v1H4zM2,2h2v1H2zM8,2h2v1H8zM2,3h1v1H2zM1,4h1v4H1zM2,8h1v1H2z"
      />
      <path
        class="highlight"
        d="M10,2h1v2H10zM11,4h1v4H11zM10,8h1v2H10zM2,10h2v1H2zM8,10h2v1H8zM4,11h4v1H4z"
      />
      <path
        class="light"
        d="M9,3h1v1H9zM10,4h1v4H10zM9,8h1v1H9zM2,9h2v1H2zM8,9h2v1H8zM4,10h4v1H4z"
      />
      <path
        class="inside"
        d="M4,2h4v1H4zM3,3h6v1H3zM2,4h8v4H2zM3,8h6v1H3zM4,9h4v1H4z"
      />
      <path class="dot" d="M5,4h2v1H5zM4,5h4v2H4zM5,7h2v1H5z" /></svg
    ><span class="text"
      ><span class="caption-text" ${Il(Ul)}
        >${_l(n,r)}</span
      ></span
    ></label
  >`}function Ul(e){if(!e||Wl.has(e))return;Wl.add(e);let t=new ResizeObserver(()=>{let n=e.parentElement;e.isConnected?n&&(n.style.width=`${gl(e.getBoundingClientRect().width)}px`):t.disconnect()});t.observe(e)}var Wl=new WeakSet,Gl=o`
  .option-button {
    position: relative;
    display: flex;
    box-sizing: border-box;
    width: max-content;
    white-space: nowrap;
  }

  /*
   * The dialog gives each control its least width (the measured one) and
   * its greatest (the room up to its neighbour); a caption between them
   * widens the control.
   */

  /*
   * The input lies over the whole control, and over a caption that reaches
   * past it, and takes the pointer.
   */
  .option-button input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    appearance: none;
  }

  .option-button svg.circle,
  .option-button span.text {
    pointer-events: none;
  }

  /*
   * A press on a disabled option button lands on the control, so that the
   * dialog sees it and can leave the focus where it is.
   */
  .option-button input:disabled {
    pointer-events: none;
  }

  .option-button svg.circle {
    position: absolute;
    left: var(--circle-left);
    top: var(--circle-top);
    width: 12px;
    height: 12px;
    shape-rendering: crispEdges;
  }

  .option-button path.shadow {
    fill: var(--button-dark);
  }

  .option-button path.dark-shadow {
    fill: var(--button-darker);
  }

  .option-button path.highlight {
    fill: var(--button-light);
  }

  /*
   * Measured in Windows 95 Paint at True Color: the inner ring's arc below
   * and right is the light edge colour, also when the button is greyed.
   */
  .option-button path.light {
    fill: var(--button-face-light);
  }

  .option-button path.inside {
    fill: white;
  }

  .option-button path.dot {
    fill: black;
    visibility: hidden;
  }

  .option-button input:checked ~ svg path.dot {
    visibility: visible;
  }

  .option-button input:disabled ~ svg path.inside,
  .option-button input:enabled:focus:active:hover ~ svg path.inside,
  .option-button[data-space-held] svg path.inside {
    fill: var(--button-face);
  }

  .option-button input:disabled ~ svg path.dot {
    fill: var(--button-dark);
  }

  /*
   * The text with room for the dotted rectangle of the focus around it: one
   * pixel left and right of the text, as high as the control.
   */
  .option-button span.text {
    position: relative;
    flex: 0 1 auto;
    min-width: 0;
    margin-left: var(--focus-left);
    height: 100%;
    overflow: hidden;
    box-sizing: border-box;
    padding: var(--text-top) 1px 0 calc(var(--text-left) - var(--focus-left));
    line-height: 13px;
  }

  .option-button input:disabled ~ span.text {
    color: var(--disabled-text);
    text-shadow: 1px 1px var(--disabled-text-backdrop);
  }

  /*
   * The dotted rectangle: a pattern of 2 by 2 pixels from its upper left
   * corner, cut to its edge, that turns light grey black and black light
   * grey.
   */
  .option-button span.caption-text {
    display: inline-block;
  }

  .option-button span.text::after {
    content: '';
    position: absolute;
    inset: 0;
    display: none;
    background: repeating-conic-gradient(
        transparent 0 25%,
        var(--button-face) 0 50%
      )
      0 0 / 2px 2px;
    clip-path: polygon(
      evenodd,
      0 0,
      100% 0,
      100% 100%,
      0 100%,
      0 0,
      1px 1px,
      1px calc(100% - 1px),
      calc(100% - 1px) calc(100% - 1px),
      calc(100% - 1px) 1px,
      1px 1px
    );
    mix-blend-mode: difference;
  }

  .option-button input:focus ~ span.text::after {
    display: block;
  }
`,Kl=o`
  fieldset {
    box-sizing: border-box;
    margin: 0;
    padding: 0 0 0 7px;
  }

  fieldset > legend {
    line-height: 15px;
  }
`;function ql(e){return hr(e,`Please enter no more than 5 characters.`,`warning`,`Paint`)}var Jl=class extends g{constructor(...e){super(...e),this.fields=el({width:0,height:0},`pels`),this.color=`colors`,this.keepUnit=()=>void 0,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}],this.keys=new tn(this,{cancel:()=>this.onCancel(),titleMenu:Jc(this),mnemonic:pt({w:()=>this.focusField(`width`),h:()=>this.focusField(`height`),i:()=>void this.chooseUnit(`inches`,!0),m:()=>void this.chooseUnit(`cm`,!0),p:()=>void this.chooseUnit(`pels`,!0),b:()=>this.chooseColor(`black-and-white`),l:()=>this.chooseColor(`colors`),d:()=>this.onDefault()}),onOtherKey:e=>this.onArrowKey(e)})}static get styles(){return o`
      ${Gl}
      ${Kl}
      ${Dl}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      /*
       * Measured in Windows 95 Paint: the fields are 23 pixels high, Width 45
       * pixels wide from 56 pixels right of the client area's left edge,
       * Height 51 pixels wide from 150 pixels right of it, both 11 pixels
       * below its top.
       */
      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 49px 51px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > .edit-control {
        width: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the groups are 191 by 49 pixels, the
       * first 5 pixels below the fields and one pixel left of the row of the
       * fields, the second 6 pixels below the first, 11 pixels above the
       * dialog's lower edge; the option buttons lie 21 pixels below a
       * group's top.
       */
      div.container > form > fieldset {
        height: 49px;
        margin: 5px -1px 0;
        padding-top: 6px;
      }

      div.container > form > fieldset + fieldset {
        margin-top: 6px;
      }

      /*
       * Measured in Windows 95 Paint: the option buttons of a group lie in one
       * row of 16 pixels, Inches 51 pixels wide, Cm 41 pixels wide from 67
       * pixels right of Inches, Pels 42 pixels wide from 123 pixels right of
       * Inches; Black and white 96 pixels wide, Colors 51 pixels wide from 112
       * pixels right of it. A wider caption widens its control up to its
       * neighbour or the group's edge (the app's own, for fonts wider than the
       * original's).
       */
      div.options {
        position: relative;
        height: 16px;
      }

      div.options > .option-button {
        position: absolute;
        top: 0;
      }

      .inches {
        left: 0;
        min-width: 51px;
        max-width: 67px;
      }

      .cm {
        left: 67px;
        min-width: 41px;
        max-width: 56px;
      }

      .pels {
        left: 123px;
        min-width: 42px;
        max-width: 57px;
      }

      .black-and-white {
        left: 0;
        min-width: 96px;
        max-width: 112px;
      }

      .colors {
        left: 112px;
        min-width: 51px;
        max-width: 68px;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin-left: 12px;
      }

      div.container > div.buttons paint-button + paint-button {
        margin-top: 5px;
      }

      div.container > div.buttons paint-button:last-of-type {
        margin-top: 6px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>this.focusField(`width`))}render(){return m` <paint-window
      caption="Attributes"
      help
      close
      @mousedown="${xt}"
    >
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${_l(`Width:`,`W`)}</span>
            ${this.renderField(`width`)}
            <span>${_l(`Height:`,`H`)}</span>
            ${this.renderField(`height`)}
          </div>

          <fieldset>
            <legend>Units</legend>
            <div class="options">
              ${this.units.map(({value:e,label:t,mnemonic:n})=>Hl({name:`unit`,value:e,caption:t,mnemonic:n,className:e,checked:this.fields.unit===e,onChange:()=>void this.chooseUnit(e)}))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            <div class="options">
              ${this.colors.map(({value:e,label:t,mnemonic:n})=>Hl({name:`color`,value:e,caption:t,mnemonic:n,className:e,goesRound:!1,checked:this.color===e,onChange:()=>this.color=e}))}
            </div>
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${_l(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}renderField(e){return El({name:e,value:this.fields[e],onInput:t=>this.fields=nl(this.fields,e,t)})}async chooseUnit(e,t=!1){let n=sl(this.fields,e);n?await this.showTooLongMessage(1,async()=>{this.fields=al(this.fields,e),await this.updateComplete;let t=this.getField(n);t?.focus(),t?.setSelectionRange(0,0)}):(this.fields=il(this.fields,e),await this.updateComplete,t&&this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus())}async showTooLongMessage(e,t){await this.keys.showMessage(async()=>{await ql(this),e===2&&await ql(this),await t()})}chooseColor(e){this.color=e,this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus()}chooseNextUnit(e,t){let n=this.units.findIndex(({value:t})=>t===e),r=this.units[n+t];n>=0&&r&&this.chooseUnit(r.value,!0)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}onArrowKey(e){let t=e.composedPath()[0],n=ml[e.key];n&&t instanceof HTMLInputElement&&t.name===`unit`&&(e.preventDefault(),this.chooseNextUnit(t.value,n))}async onOk(){if(this.keys.showsMessage)return;let{fields:e,color:t}=this,n=ol(e);n?(this.keepUnit(e.unit),await this.showTooLongMessage(cl(e),async()=>{this.fields=ll(e),await this.updateComplete,this.focusField(n)})):this.dispatchEvent(new CustomEvent(`close`,{detail:{...rl(e),unit:e.unit,color:t}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){let{width:e,height:t}=screen;this.fields=tl(this.fields,{width:e,height:t}),this.updateComplete.then(()=>{let e=this.shadowRoot?.activeElement;e instanceof HTMLInputElement&&e.type===`text`&&e.setSelectionRange(0,0)})}};N([y()],Jl.prototype,`fields`,void 0),N([y()],Jl.prototype,`color`,void 0),Jl=N([_(`paint-dialog-attributes`)],Jl);var Yl=class extends g{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1,this.keys=new tn(this,{cancel:()=>this.onCancel(),titleMenu:Jc(this),mnemonic:pt(Object.fromEntries(ic.map(e=>[e.toString(),()=>this.chooseSize(e)])))})}static get styles(){return o`
      ${Gl}
      ${Kl}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        width: 306px;
      }

      div.container {
        display: flex;
        margin: 11px 11px 12px;
      }

      div.container > form {
        flex: 1;
      }

      div.container > form > div.current-level {
        display: flex;
        height: 15px;
        margin-bottom: 7px;
      }

      div.container > form > div.current-level > span.label {
        margin-left: 10px;
        width: 128px;
      }

      /*
       * Measured in Windows 95 Paint: the group is 93 pixels high, 33 pixels
       * below the top of the dialog's area, and the dialog's area 138 pixels
       * high; the first row of option buttons lies 29 pixels below the group's
       * top. The option buttons are 44 by 16 pixels, 100 %, 400 % and 800 % in
       * a row, one every 57 pixels, and 200 % and 600 % 31 pixels below 100 %
       * and 400 %. A wider caption widens its control up to its neighbour or
       * the group's edge (the app's own, for fonts wider than the original's).
       */
      div.container > form > fieldset {
        height: 93px;
        padding-top: 14px;
      }

      div.container > form > fieldset > div.zoom-levels {
        position: relative;
        height: 47px;
      }

      div.zoom-levels > .option-button {
        position: absolute;
        min-width: 44px;
        max-width: 57px;
      }

      .zoom-1,
      .zoom-2 {
        left: 0;
      }

      .zoom-4,
      .zoom-6 {
        left: 57px;
      }

      div.zoom-levels > .zoom-8 {
        left: 114px;
        max-width: 66px;
      }

      .zoom-1,
      .zoom-4,
      .zoom-8 {
        top: 0;
      }

      .zoom-2,
      .zoom-6 {
        top: 31px;
      }

      div.container > div.buttons {
        display: flex;
        flex-direction: column;
        margin: 0 1px 0 11px;
      }

      div.container > div.buttons > paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize,St(this,`input[type="radio"]:checked`)}render(){return m`
      <paint-window caption="Custom Zoom" help close @mousedown="${xt}">
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize*100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${ic.map(e=>Hl({name:`zoom`,value:e.toString(),caption:`${e*100}%`,mnemonic:e.toString(),className:`zoom-${e}`,goesRound:!1,checked:this.selectedMagnifierSize===e,onChange:()=>this.selectedMagnifierSize=e}))}
              </div>
            </fieldset>
          </form>
          <div class="buttons">
            <paint-button @click="${()=>this.onOk()}" tabindex="0"
              >OK</paint-button
            >
            <paint-button @click="${()=>this.onCancel()}" tabindex="0"
              >Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `}chooseSize(e){this.selectedMagnifierSize=e,Ct(this,`input[value="${e}"]`)}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([v({type:Number,attribute:!1})],Yl.prototype,`currentMagnifierSize`,void 0),N([y()],Yl.prototype,`selectedMagnifierSize`,void 0),Yl=N([_(`paint-dialog-custom-zoom`)],Yl);var Xl=class extends g{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value,this.keys=new tn(this,{cancel:()=>this.onCancel(),titleMenu:Jc(this),mnemonic:e=>pt({f:()=>this.chooseMode(`flip-horizontal`),v:()=>this.chooseMode(`flip-vertical`),r:()=>this.chooseMode(`rotate`),...this.selectedMode===`rotate`?{9:()=>this.chooseDegree(90),1:()=>this.chooseDegree(180),2:()=>this.chooseDegree(270)}:{}})(e)})}static get styles(){return o`
      ${Gl}
      ${Kl}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      .content {
        display: flex;
        padding: 11px 11px 12px;
      }

      /*
       * Measured in Windows 95 Paint: the dialog is 306 by 201 pixels; the
       * group is 194 by 153 pixels, 11 pixels from the left and the upper
       * edge of the dialog's area and 12 pixels above its lower edge, and
       * its first option button lies 22 pixels below its top. OK lies 16
       * pixels below the area's top, 8 pixels right of the group.
       */
      paint-window {
        width: 306px;
      }

      fieldset {
        width: 194px;
        height: 153px;
        padding-top: 7px;
      }

      /*
       * Measured in Windows 95 Paint: Flip horizontal (116 pixels wide), Flip
       * vertical and Rotate by angle (108 pixels wide) are 15 pixels high, one
       * every 21 pixels; the angles are 16 pixels high and 45, 47 and 50 pixels
       * wide, 54 pixels further right, from 65 pixels below Flip horizontal,
       * one every 21 pixels. A wider caption widens its control up to its
       * neighbour or the group's edge (the app's own, for fonts wider than the
       * original's).
       */
      .options {
        position: relative;
        width: 174px;
        height: 123px;
      }

      .options > .option-button {
        position: absolute;
        left: 0;
      }

      .flip-horizontal {
        top: 0;
        min-width: 116px;
        max-width: 183px;
      }

      .flip-vertical {
        top: 21px;
        min-width: 108px;
        max-width: 183px;
      }

      .rotate {
        top: 42px;
        min-width: 108px;
        max-width: 183px;
      }

      .options > .degree {
        left: 54px;
        max-width: 129px;
      }

      .degree-90 {
        top: 65px;
        min-width: 45px;
      }

      .degree-180 {
        top: 86px;
        min-width: 47px;
      }

      .degree-270 {
        top: 107px;
        min-width: 50px;
      }

      .buttons {
        width: 75px;
        display: flex;
        flex-direction: column;
        margin-left: 8px;
        padding-top: 5px;
      }

      .buttons paint-button {
        margin-bottom: 5px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),St(this,`input`)}render(){return m`
      <paint-window
        caption="Flip and Rotate"
        help
        close
        @mousedown="${xt}"
      >
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip or rotate</legend>
              <div class="options">
                ${this.modes.map(e=>Hl({name:`mode`,value:e.value,caption:e.text,mnemonic:e.mnemonic,height:15,className:e.value,goesRound:!1,checked:e.value===this.selectedMode,onChange:()=>this.selectedMode=e.value}))}
                ${this.degrees.map(e=>Hl({name:`degree`,value:e.value.toString(),caption:`${e.value}°`,mnemonic:e.mnemonic,className:`degree degree-${e.value}`,checked:e.value===this.selectedDegree,disabled:this.selectedMode!==`rotate`,onChange:()=>this.selectedDegree=e.value}))}
              </div>
            </fieldset>
          </div>
          <div class="buttons">
            <paint-button @click="${()=>this.onOk()}" tabindex="0">
              OK
            </paint-button>
            <paint-button @click="${()=>this.onCancel()}" tabindex="0">
              Cancel
            </paint-button>
          </div>
        </div>
      </paint-window>
    `}chooseMode(e){this.selectedMode=e,Ct(this,`input[value="${e}"]`)}chooseDegree(e){this.selectedDegree=e,Ct(this,`input[value="${e}"]`)}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y()],Xl.prototype,`selectedMode`,void 0),N([y()],Xl.prototype,`selectedDegree`,void 0),Xl=N([_(`paint-dialog-flip-and-rotate`)],Xl);function Zl(e=document){let t={capture:!0},n=()=>{e.removeEventListener(`contextmenu`,r,t),e.removeEventListener(`pointerdown`,n,t)},r=e=>{e.preventDefault(),n()};e.addEventListener(`contextmenu`,r,t),e.addEventListener(`pointerdown`,n,t)}var Ql=new Set([`pointerdown`,`pointerup`,`mousedown`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`]),$l=2;function eu(e){return(e.own?tu(e):void 0)||(e.cancelled&&!Ql.has(e.type)?`pass`:`swallow`)}function tu({type:e,button:t,buttons:n,cancelled:r}){if(e===`pointerup`)return r?`finish`:`place`;if(e===`lostpointercapture`)return r?`swallow`:`finish`;if(e===`pointermove`&&n===0||e===`pointercancel`)return`finish`;if(e===`pointermove`)return r?t===$l?`swallow`:void 0:t===0?`place-held`:t===$l?`cancel`:`follow`}function nu({type:e,fromPointer:t,elapsed:n}){return[`click`,`auxclick`,`contextmenu`].includes(e)&&t&&n<100}var ru={above:2,height:49},iu=`paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher`,au=58;function ou(e){let t=[...e.shadowRoot?.children??[]].find(e=>e.tagName===`DIV`)?.getBoundingClientRect()??new DOMRect,n=t=>e.shadowRoot?.querySelector(`paint-tool-bar.color-box.${t}`)?.getBoundingClientRect(),r=n(`bottom`)?.top??t.bottom-ru.height,i=e=>({corner:{x:e,y:t.top},room:t.height}),a=e=>({corner:{x:t.left,y:e},room:t.width});return{left:i(t.left),right:i(t.right-au),bottom:a(r-ru.above),top:a(n(`top`)?.top??t.top)}}function su(e,t){return t.docked?ou(e)[t.side].room:0}function cu(e,t){let n=e.drawingContext.view[jr(t)];return Xr(t,n,su(e,n),uu())}function lu(e,t){let n=cu(e,t);return n.docked?n.offset:0}function uu(){return{width:innerWidth,height:innerHeight}}var du=!1;function fu(e,t,n){let r=cu(e,t);if(n.button!==0||n.pointerType===`touch`||!r.docked)return;let{corner:i}=ou(e)[r.side],a=Lr(r.side,i,r.offset),o={x:n.clientX-a.x,y:n.clientY-a.y};!pu(n)&&zr(t,o)&&mu(e,t,n)}function pu(e){return e.composedPath().some(e=>e instanceof Element&&e.matches(iu))}function mu(e,t,n){if(n.preventDefault(),n.stopPropagation(),du)return;du=!0,Zl();let r=ou(e),i={bar:t,docks:r,place:cu(e,t),pointer:mn({x:n.clientX,y:n.clientY},uu())},a=document.createElement(`paint-bar-outline`);e.shadowRoot?.append(a),e.setPointerCapture?.(n.pointerId);let o=i.pointer,s=!1,c=!0,l,u=()=>{c&&(l=Vr(i,o,s),a.box=l.box,a.thin=l.docks)},d=e=>e instanceof PointerEvent&&e.pointerId===n.pointerId,f=()=>{e.hasPointerCapture?.(n.pointerId)&&e.releasePointerCapture(n.pointerId)},p=()=>{c=!1,a.remove(),f()},ee=()=>{p(),du=!1;for(let e of gu)globalThis.removeEventListener(e,ne,!0);globalThis.removeEventListener(`keydown`,re,!0),globalThis.removeEventListener(`keyup`,re,!0),globalThis.removeEventListener(`blur`,ee),document.removeEventListener(`visibilitychange`,ee),hu()},te=()=>{if(c){let n=Ur(r,l);e.drawingContext.view[jr(t)]=Xr(t,n,n.docked?r[n.side].room:0,uu()),ei(e.drawingContext.view),D(e)}p()},ne=e=>{let t=e instanceof PointerEvent?e:void 0,n=eu({type:e.type,button:t?.button??e.button??-1,buttons:t?.buttons??0,own:d(e),cancelled:!c});n!==`pass`&&(e.stopImmediatePropagation(),e.preventDefault()),n===`place`?(te(),ee()):n===`place-held`?te():n===`finish`?ee():n===`cancel`?p():n===`follow`&&t&&(o=mn({x:t.clientX,y:t.clientY},uu()),u())},re=e=>{e.type===`keydown`&&(e.stopImmediatePropagation(),e.preventDefault()),e.key===`Escape`&&e.type===`keydown`?p():e.key===`Control`&&(s=e.type===`keydown`,u())};for(let e of gu)globalThis.addEventListener(e,ne,!0);globalThis.addEventListener(`keydown`,re,!0),globalThis.addEventListener(`keyup`,re,!0),globalThis.addEventListener(`blur`,ee),document.addEventListener(`visibilitychange`,ee),u()}function hu(){let e=[`click`,`auxclick`,`contextmenu`],t=performance.now(),n=e=>{let{detail:n=0,pointerId:r=-1}=e;nu({type:e.type,fromPointer:n>0||r>0,elapsed:performance.now()-t})&&(e.stopImmediatePropagation(),e.preventDefault())},r=()=>{clearTimeout(i);for(let t of e)globalThis.removeEventListener(t,n,!0);globalThis.removeEventListener(`pointerdown`,r,!0),globalThis.removeEventListener(`keydown`,r,!0)},i=setTimeout(r,100);for(let t of e)globalThis.addEventListener(t,n,!0);globalThis.addEventListener(`pointerdown`,r,!0),globalThis.addEventListener(`keydown`,r,!0)}var gu=[`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`pointerover`,`pointerout`,`pointerenter`,`pointerleave`,`gotpointercapture`,`lostpointercapture`,`mousedown`,`mousemove`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`],_u=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.bar=`toolBox`,this.resize=()=>this.requestUpdate(),this.mover={getPlace:()=>{let e=cu(this.getHost(),this.bar);return e.docked?{x:0,y:0}:{x:e.x,y:e.y}},setPlace:({x:e,y:t},n)=>{let{view:r}=this.drawingContext;r[jr(this.bar)]=Xr(this.bar,{docked:!1,x:e,y:t},0,{width:innerWidth,height:innerHeight}),n&&ei(r),D(this)}}}static get styles(){return o`
      paint-window {
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        touch-action: none;
      }

      /* One silver row below the title bar. */
      .content {
        margin-top: 1px;
        overflow: hidden;
      }

      /*
       * Measured in Windows 95 Paint: the bar lies 3 columns and 19 rows
       * inside the window, so the window's silver row and its title bar's
       * last row cover the first two rows of the tool box, as the line at
       * the top of its column does while it is docked.
       */
      paint-tool-box {
        margin-top: -2px;
        height: 271px;
      }

      paint-color-box {
        margin-top: 7px;
      }
    `}connectedCallback(){super.connectedCallback(),globalThis.addEventListener(`resize`,this.resize),this.stopHearingActivity=fr(()=>this.requestUpdate())}disconnectedCallback(){super.disconnectedCallback(),globalThis.removeEventListener(`resize`,this.resize),this.stopHearingActivity?.()}onPointerDown(e){e.composedPath().some(e=>e instanceof Element&&e.matches(`paint-window-title-bar-button`))||pu(e)||(e.button===0?mu(this.getHost(),this.bar,e):e.stopPropagation())}getHost(){return this.getRootNode().host}hide(){ti(this.drawingContext,this.bar,!1),D(this)}render(){let e=cu(this.getHost(),this.bar),t=e.docked?{x:0,y:0}:e,{width:n,height:r}=Rr({...t,...Pr[this.bar]});return m`
      <paint-window
        caption="${this.bar===`toolBox`?`Tools`:`Colors`}"
        tool
        bar
        close
        ?inactive="${!or(+!!T(this),lr())}"
        .mover="${this.mover}"
        style="${w({transform:`translate(${t.x}px, ${t.y}px)`,width:`${n}px`,height:`${r}px`})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @contextmenu="${e=>e.preventDefault()}"
        @close="${this.hide}"
      >
        <div class="content">
          ${this.bar===`toolBox`?m`<paint-tool-box
                  .drawingContext="${this.drawingContext}"
                ></paint-tool-box>`:m`<paint-color-box
                  .drawingContext="${this.drawingContext}"
                ></paint-color-box>`}
        </div>
      </paint-window>
    `}};N([v({type:Object})],_u.prototype,`drawingContext`,void 0),N([v()],_u.prototype,`bar`,void 0),_u=N([_(`paint-dialog-floating-bar`)],_u);var vu={group:`stretch`,unit:`%`,smallest:1,largest:500,notANumber:`Please enter an integer.`},yu={group:`skew`,unit:`Degrees`,smallest:0,largest:89,notANumber:`Please enter a positive integer.`},bu=[{...yu,name:`skewHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`o`,choice:`Skew horizontally`,label:`Skew horizontally, in degrees`},{...yu,name:`skewVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`e`,choice:`Skew vertically`,label:`Skew vertically, in degrees`},{...vu,name:`stretchVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`V`,choice:`Stretch vertically`,label:`Stretch vertically, in percent`},{...vu,name:`stretchHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`H`,choice:`Stretch horizontally`,label:`Stretch horizontally, in percent`}];function xu(e,t){if(!/^\s*[+-]?\d+\s*$/.test(t))return e.notANumber;let n=Number(t);return n<e.smallest||n>e.largest?`Please enter an integer between ${e.smallest} and ${e.largest}.`:t.trim().startsWith(`-`)?e.notANumber:void 0}function Su(e){let t=$e(e);return bu.find(({mnemonic:e})=>e.toLowerCase()===t)}var Cu={x:27,y:78},wu=class extends g{constructor(...e){super(...e),this.stretchHorizontal=!0,this.skewHorizontal=!0,this.values={stretchHorizontal:`100`,stretchVertical:`100`,skewHorizontal:`0`,skewVertical:`0`},this.keys=new tn(this,{cancel:()=>this.onCancel(),titleMenu:Jc(this),mnemonic:e=>{let t=Su(e);return t&&(()=>this.chooseByMnemonic(t))}})}static get styles(){return o`
      ${Gl}
      ${Dl}

      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      /*
       * Measured in Windows 95 Paint: the dialog shows the font of the other
       * dialogs, 8 points high, and its parts lie at fixed places that leave
       * room for that font only. The text takes the application's font
       * family; a font of up to 11 pixels keeps its size, so that a face
       * made for 8 points that is drawn on whole pixels at 11 is not
       * scaled, and a larger one is drawn at 8 points, so that its captions
       * do not run into the fields (the app's own).
       */
      .content {
        position: relative;
        width: 378px;
        height: 245px;
        font-size: min(1em, max(8pt, 22px - 1em));
      }

      .content > * {
        position: absolute;
        box-sizing: border-box;
        margin: 0;
      }

      /* An etched frame: a dark line with a light one right of and below it. */
      .group {
        left: 11px;
        width: 270px;
        height: 103px;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark);
      }

      .group.stretch {
        top: 17px;
      }

      .group.skew {
        top: 131px;
      }

      .caption {
        left: 18px;
        height: 13px;
        padding: 0 2px 0 3px;
        line-height: 13px;
        background-color: var(--button-face);
      }

      .caption.stretch {
        top: 11px;
      }

      .caption.skew {
        top: 125px;
      }

      svg {
        left: 23px;
        width: 32px;
        height: 32px;
        shape-rendering: crispEdges;
      }

      svg.stretch-horizontal {
        top: 33px;
      }

      svg.stretch-vertical {
        top: 73px;
      }

      svg.skew-horizontal {
        top: 146px;
      }

      svg.skew-vertical {
        top: 187px;
      }

      /*
       * A wider caption widens its control up to the field beside it (the
       * app's own, for fonts wider than the original's).
       */
      .option-button {
        left: 74px;
        min-width: 69px;
        max-width: 78px;
      }

      /*
       * Measured in Windows 95 Paint: the fields are 66 by 23 pixels. A
       * press on a disabled field leaves the focus where it is (a click on
       * the disabled field of Vertical left the focus on Horizontal).
       */
      .edit-control {
        width: 66px;
      }

      /*
       * Measured in Windows 95 Paint: the field of the first radio button
       * lies one pixel further right than the other three.
       */
      input.stretchHorizontal {
        left: 153px;
        top: 42px;
      }

      input.stretchVertical,
      input.skewHorizontal,
      input.skewVertical {
        left: 152px;
      }

      .option-button.stretchHorizontal {
        top: 44px;
        max-width: 79px;
      }

      input.stretchVertical {
        top: 81px;
      }

      .option-button.stretchVertical {
        top: 83px;
      }

      input.skewHorizontal {
        top: 156px;
      }

      .option-button.skewHorizontal {
        top: 158px;
      }

      input.skewVertical {
        top: 195px;
      }

      .option-button.skewVertical {
        top: 197px;
      }

      .unit {
        left: 224px;
        height: 13px;
        line-height: 13px;
      }

      .unit.stretchHorizontal {
        top: 46px;
      }

      .unit.stretchVertical {
        top: 85px;
      }

      .unit.skewHorizontal {
        top: 159px;
      }

      .unit.skewVertical {
        top: 198px;
      }

      paint-button {
        left: 291px;
      }

      paint-button.ok {
        top: 13px;
      }

      paint-button.cancel {
        top: 41px;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.placeWindow(),this.radios?.[0]?.focus()})}render(){return m`<paint-window
      caption="Stretch and Skew"
      help
      close
      @mousedown="${xt}"
    >
      <div class="content">
        <div class="group stretch"></div>
        <span class="caption stretch">Stretch</span>
        <svg class="stretch-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M31,10h1v19H31zM0,29h32v1H0z" />
          <path fill="#c0c0c0" d="M30,11h1v17H30zM1,28h30v1H1z" />
          <path fill="#808080" d="M0,10h31v1H0zM0,11h1v18H0z" />
          <path
            fill="#ff0000"
            d="M9,1h1v1H9zM22,1h1v1H22zM8,2h2v1H8zM22,2h2v1H22zM7,3h3v1H7zM22,3h3v1H22zM6,4h20v1H6zM7,5h3v1H7zM22,5h3v1H22zM8,6h2v1H8zM22,6h2v1H22zM9,7h1v1H9zM22,7h1v1H22z"
          />
          <path fill="#ffffff" d="M1,11h29v17H1z" />
        </svg>
        <svg class="stretch-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#000000" d="M20,0h1v31H20zM1,31h20v1H1z" />
          <path fill="#c0c0c0" d="M19,1h1v29H19zM2,30h18v1H2z" />
          <path fill="#808080" d="M1,0h19v1H1zM1,1h1v30H1z" />
          <path
            fill="#ff0000"
            d="M27,6h1v1H27zM26,7h3v1H26zM25,8h5v1H25zM24,9h7v1H24zM27,10h1v12H27zM24,22h7v1H24zM25,23h5v1H25zM26,24h3v1H26zM27,25h1v1H27z"
          />
          <path fill="#ffffff" d="M2,1h17v29H2z" />
        </svg>
        ${this.renderRow(`stretch`,!0)} ${this.renderRow(`stretch`,!1)}
        <div class="group skew"></div>
        <span class="caption skew">Skew</span>
        <svg class="skew-horizontal" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M31,13h1v2H31zM30,15h1v1H30zM29,16h1v1H29zM28,17h1v1H28zM27,18h1v1H27zM26,19h1v1H26zM25,20h1v1H25zM24,21h1v1H24zM23,22h1v1H23zM22,23h1v1H22zM21,24h1v1H21zM20,25h1v1H20zM19,26h1v1H19zM18,27h1v1H18zM17,28h1v1H17zM0,29h17v1H0z"
          />
          <path
            fill="#c0c0c0"
            d="M30,14h1v1H30zM29,15h1v1H29zM28,16h1v1H28zM27,17h1v1H27zM26,18h1v1H26zM25,19h1v1H25zM24,20h1v1H24zM23,21h1v1H23zM22,22h1v1H22zM21,23h1v1H21zM20,24h1v1H20zM19,25h1v1H19zM18,26h1v1H18zM17,27h1v1H17zM1,28h16v1H1z"
          />
          <path
            fill="#808080"
            d="M15,13h16v1H15zM14,14h1v1H14zM13,15h1v1H13zM12,16h1v1H12zM11,17h1v1H11zM10,18h1v1H10zM9,19h1v1H9zM8,20h1v1H8zM7,21h1v1H7zM6,22h1v1H6zM5,23h1v1H5zM4,24h1v1H4zM3,25h1v1H3zM2,26h1v1H2zM1,27h1v1H1zM0,28h1v1H0z"
          />
          <path
            fill="#ff0000"
            d="M19,3h1v1H19zM19,4h2v1H19zM19,5h3v1H19zM6,6h17v1H6zM19,7h3v1H19zM19,8h2v1H19zM19,9h1v1H19z"
          />
          <path
            fill="#ffffff"
            d="M15,14h15v1H15zM14,15h15v1H14zM13,16h15v1H13zM12,17h15v1H12zM11,18h15v1H11zM10,19h15v1H10zM9,20h15v1H9zM8,21h15v1H8zM7,22h15v1H7zM6,23h15v1H6zM5,24h15v1H5zM4,25h15v1H4zM3,26h15v1H3zM2,27h15v1H2z"
          />
        </svg>
        <svg class="skew-vertical" viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#000000"
            d="M17,0h1v20H17zM16,20h1v1H16zM15,21h1v1H15zM14,22h1v1H14zM13,23h1v1H13zM12,24h1v1H12zM11,25h1v1H11zM10,26h1v1H10zM9,27h1v1H9zM8,28h1v1H8zM7,29h1v1H7zM6,30h1v1H6zM5,31h1v1H5z"
          />
          <path
            fill="#c0c0c0"
            d="M16,1h1v19H16zM15,20h1v1H15zM14,21h1v1H14zM13,22h1v1H13zM12,23h1v1H12zM11,24h1v1H11zM10,25h1v1H10zM9,26h1v1H9zM8,27h1v1H8zM7,28h1v1H7zM6,29h1v1H6z"
          />
          <path
            fill="#808080"
            d="M16,0h1v1H16zM15,1h1v1H15zM14,2h1v1H14zM13,3h1v1H13zM12,4h1v1H12zM11,5h1v1H11zM10,6h1v1H10zM9,7h1v1H9zM8,8h1v1H8zM7,9h1v1H7zM6,10h1v1H6zM5,11h1v20H5z"
          />
          <path
            fill="#ff0000"
            d="M24,7h1v1H24zM23,8h3v1H23zM22,9h5v1H22zM21,10h7v1H21zM24,11h1v13H24z"
          />
          <path
            fill="#ffffff"
            d="M15,2h1v1H15zM14,3h2v1H14zM13,4h3v1H13zM12,5h4v1H12zM11,6h5v1H11zM10,7h6v1H10zM9,8h7v1H9zM8,9h8v1H8zM7,10h9v1H7zM6,11h10v9H6zM6,20h9v1H6zM6,21h8v1H6zM6,22h7v1H6zM6,23h6v1H6zM6,24h5v1H6zM6,25h4v1H6zM6,26h3v1H6zM6,27h2v1H6zM6,28h1v1H6z"
          />
        </svg>
        ${this.renderRow(`skew`,!0)} ${this.renderRow(`skew`,!1)}
        <paint-button class="ok" tabindex="0" @click="${this.onOk}"
          >OK</paint-button
        >
        <paint-button class="cancel" tabindex="0" @click="${this.onCancel}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}renderRow(e,t){let n=bu.find(n=>n.group===e&&n.horizontal===t),r=this.isHorizontal(e)===t;return m`
      ${Hl({name:e,caption:n.caption,mnemonic:n.mnemonic,checked:r,className:n.name,label:n.choice,onChange:()=>this.choose(e,t)})}
      ${El({name:n.name,value:this.values[n.name],className:n.name,label:n.label,disabled:!r,onInput:e=>this.setValue(n.name,e)})}
      <span class="unit ${n.name}">${n.unit}</span>
    `}isHorizontal(e){return e===`stretch`?this.stretchHorizontal:this.skewHorizontal}choose(e,t){e===`stretch`?this.stretchHorizontal=t:this.skewHorizontal=t}setValue(e,t){this.values={...this.values,[e]:t}}placeWindow(){let e=this.getRootNode().querySelector?.(`paint-menu-bar`);if(!this.window||!e)return;let t=this.getBoundingClientRect(),n=e.getBoundingClientRect();this.window.position={x:n.left-t.left+Cu.x,y:n.bottom-t.top+Cu.y},this.window.moveWindow()}chooseByMnemonic(e){this.choose(e.group,e.horizontal),this.updateComplete.then(()=>this.shadowRoot?.querySelectorAll(`input[name="${e.group}"]`)[+!e.horizontal]?.focus())}async onOk(){if(this.keys.showsMessage)return;for(let e of bu){let t=xu(e,this.values[e.name]);if(t){await this.keys.showMessage(async()=>{await hr(this,t,`warning`,`Paint`),this.focusField(e.name)});return}}let e=e=>Number(this.values[e]);this.dispatchEvent(new CustomEvent(`close`,{detail:{stretchHorizontal:this.stretchHorizontal,percent:e(this.stretchHorizontal?`stretchHorizontal`:`stretchVertical`),skewHorizontal:this.skewHorizontal,degrees:e(this.skewHorizontal?`skewHorizontal`:`skewVertical`)}}))}focusField(e){let t=this.shadowRoot?.querySelector(`input[name="${e}"]`);t&&!t.disabled&&(t.focus(),t.select())}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y()],wu.prototype,`stretchHorizontal`,void 0),N([y()],wu.prototype,`skewHorizontal`,void 0),N([y()],wu.prototype,`values`,void 0),N([b(`paint-window`)],wu.prototype,`window`,void 0),N([Ze(`input[type="radio"]`)],wu.prototype,`radios`,void 0),wu=N([_(`paint-dialog-stretch-skew`)],wu);var Tu=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],Eu=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],Du;async function Ou(){return Du||Promise.resolve([...Eu])}function ku(){return!Du&&`queryLocalFonts`in window&&(Du=Au(),!0)}async function Au(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}function ju(e){if(e===``)return{keep:!0};let t=/^\s*([+-]?)(\d+)/.exec(e),n=t?Number(t[2]):0;if(n===0)return{invalid:!0};let r=Math.min(n,2**53-1);return{size:t?.[1]===`-`?1:r}}var Mu=new WeakMap;function Nu(e,t){let n=S(e);n&&Mu.set(n,t)}function F({text:e,element:t}){let n=e?.active?S(t):null;return n?Mu.get(n):void 0}var Pu=`M0,0h7v1H0zM1,1h3v3H1zM5,1h3v3H5zM1,4h6v1H1zM1,5h3v3H1zM5,5h3v3H5zM0,8h7v1H0z`,Fu=`M4,0h5v1H4zM5,1h2v1H5zM4,2h2v2H4zM3,4h2v2H3zM2,6h2v2H2zM0,8h5v1H0z`,Iu=`M0,0h3v1H0zM5,0h2v1H5zM1,1h2v4H1zM5,1h2v4H5zM1,5h6v1H1zM2,6h5v1H2zM1,8h6v1H1z`,I=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.fonts=[],this.active=!1,this.heldOver=!1,this.pressElsewhere=e=>{let t=this.sizeField;if(!t||e.composedPath().includes(t))return;let n=t.takeText();n!==void 0&&!this.commitSize(n)&&(e.preventDefault(),e.stopImmediatePropagation())},this.fontSizes=Tu.map(String)}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        width: 343px;
        height: 51px;
      }

      /* The controls lie where they were measured in the window. */
      .content {
        position: relative;
        height: 30px;
      }

      .font-list {
        position: absolute;
        left: 5px;
        top: 6px;
        width: 164px;
        height: 20px;
      }

      .font-sizes {
        position: absolute;
        left: 178px;
        top: 6px;
        width: 72px;
        height: 21px;
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one.
       */
      .style {
        position: absolute;
        top: 4px;
        width: 23px;
        height: 22px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark);
        background-color: var(--button-face);
      }

      /*
       * Measured in Windows 95 Paint: a button that is on is black at the top
       * and the left, white at the bottom and the right and in the two other
       * corners, grey and silver inside that, and a checker of white and
       * silver within, white where the column and the row in the window add
       * up to an even number. A button held down with the pointer on it has
       * the same edges and is silver within.
       */
      .style.on,
      .style.pressed {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face),
          inset 2px 2px var(--button-dark);
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
      }

      .style.pressed {
        background-image: none;
      }

      .italic.on {
        background-position: 1px 0;
      }

      .style svg {
        display: block;
        height: 9px;
        margin: 6px 0 0 7px;
        shape-rendering: crispEdges;
      }

      .style.on svg,
      .style.pressed svg {
        margin: 7px 0 0 8px;
      }

      .style path {
        fill: var(--button-text);
      }

      .bold {
        left: 261px;
      }

      .italic {
        left: 284px;
      }

      .underline {
        left: 307px;
      }
    `}async firstUpdated(e){super.firstUpdated(e),this.placeWindow(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.addEventListener(`close`,()=>{this.drawingContext.text.showToolbar=!1,ys(this.drawingContext),D(this)}),this.addEventListener(`focusin`,()=>this.active=!0),this.renderRoot.addEventListener(`focusin`,()=>F(this.drawingContext)?.takeKeysToFontsWindow()),this.addEventListener(`focusout`,()=>{setTimeout(()=>this.active=this.matches(`:focus-within`)||qc(this.window))}),await this.loadFonts()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.window&&(this.drawingContext.text.fontsWindow={...this.window.position}),ur(`fonts`,!1)}updated(e){super.updated(e),e.has(`active`)&&ur(`fonts`,this.active)}focus(){this.updateComplete.then(()=>this.fontList?.focus())}placeWindow(){let{window:e}=this,t=this.drawingContext.text.fontsWindow;e&&t&&(e.position={...t},e.moveWindow())}onKeyDown(e){if(!(e.ctrlKey||e.metaKey||e.altKey)&&e.key!==`Delete`&&e.stopPropagation(),e.key===`Tab`){e.preventDefault();let{fontList:t}=this;(t&&e.composedPath().includes(t)?this.sizeField:this.fontList)?.focus()}else e.key===`Escape`&&(e.preventDefault(),this.drawingContext.element?.shadowRoot?.querySelector(`paint-text-area`)?.discardTextBox())}activate(e){e.composedPath().some(e=>e instanceof HTMLElement&&(e.localName===`paint-combo-box`||e.classList.contains(`style`)))||(e.preventDefault(),this.fontList?.focus())}updateFont(e){this.drawingContext.text.font=e,D(this)}updateSize(e){this.drawingContext.text.size=e,D(this)}commitSize(e){if(!this.drawingContext.text.active)return!0;if(T(this))return!1;let t=ju(e);return`size`in t?(this.typedSize={text:e,size:t.size},this.updateSize(t.size),!0):`keep`in t?(this.sizeField?.reset(),!0):(hr(this,`The font size must be a numeric value.`,`warning`,`Paint`).then(()=>{this.sizeField?.reset(),F(this.drawingContext)?.selectAllWithoutKeys()}),!1)}getSizeText(){let{size:e}=this.drawingContext.text,t=this.typedSize;return t?.size===e?t.text:String(e)}press(e,t){e.preventDefault(),e.button===0&&(e.currentTarget.setPointerCapture?.(e.pointerId),this.held=t,this.heldOver=!0,this.fontList?.focus())}moveHeld(e){if(this.held){let{left:t,right:n,top:r,bottom:i}=e.currentTarget.getBoundingClientRect(),{clientX:a,clientY:o}=e;this.heldOver=a>=t&&a<n&&o>=r&&o<i}}release(e){this.held===e&&(this.heldOver&&(this.drawingContext.text[e]=!this.drawingContext.text[e],D(this)),this.held=void 0)}render(){if(!this.drawingContext.view.textToolbar)return m``;let{font:e}=this.drawingContext.text;return m`
      <paint-window
        caption="Fonts"
        tool
        close
        ?inactive="${!this.active}"
        @pointerdown="${e=>this.activate(e)}"
      >
        <div class="content" @keydown="${this.onKeyDown}">
          <paint-combo-box
            class="font-list"
            symbol
            .rowHeight="${14}"
            .entries="${this.fonts}"
            .value="${e}"
            @pointerdown="${()=>this.onFontListPress()}"
            @entry-highlight="${e=>this.updateFont(e.detail)}"
            @entry-choose="${e=>this.updateFont(e.detail)}"
          ></paint-combo-box>
          <paint-combo-box
            class="font-sizes"
            editable
            .entries="${this.fontSizes}"
            .value="${this.getSizeText()}"
            @entry-choose="${e=>this.updateSize(Number(e.detail))}"
            @field-commit="${e=>this.commitSize(e.detail)}"
          ></paint-combo-box>
          ${this.renderStyle(`bold`,8,Pu)}
          ${this.renderStyle(`italic`,9,Fu)}
          ${this.renderStyle(`underline`,7,Iu)}
        </div>
      </paint-window>
    `}renderStyle(e,t,n){let r=this.held===e&&this.heldOver;return m`<div
      class="style ${e} ${this.drawingContext.text[e]&&!r?`on`:``} ${r?`pressed`:``}"
      @pointerdown="${t=>this.press(t,e)}"
      @pointermove="${this.moveHeld}"
      @pointerup="${()=>this.release(e)}"
      @pointercancel="${()=>this.held=void 0}"
    >
      <svg viewBox="0 0 ${t} 9" width="${t}" height="9">
        <path d="${n}" />
      </svg>
    </div>`}async onFontListPress(){ku()&&await this.loadFonts()}async loadFonts(){let e=await Ou().catch(()=>[]);e.length>0&&(this.fonts=[...e].sort((e,t)=>e.localeCompare(t)))}};N([v({type:Object})],I.prototype,`drawingContext`,void 0),N([y()],I.prototype,`fonts`,void 0),N([y()],I.prototype,`active`,void 0),N([y()],I.prototype,`held`,void 0),N([y()],I.prototype,`heldOver`,void 0),N([y()],I.prototype,`typedSize`,void 0),N([b(`paint-window`)],I.prototype,`window`,void 0),N([b(`paint-combo-box.font-list`)],I.prototype,`fontList`,void 0),N([b(`paint-combo-box.font-sizes`)],I.prototype,`sizeField`,void 0),I=N([_(`paint-dialog-text-toolbar`)],I);function Lu(e){let{tool:t,selection:n}=e;return t!==mc&&t!==pc||!rc(e)||!!n}var Ru=class{canExecute({magnifierSize:e}){return e!==1}isChecked(e){return Er(e)}execute(e){Dr(e,!Er(e)),D(e.element)}},zu=[{caption:`Thumbnail`,helpText:`Shows or hides the thumbnail.`,instance:new Ru}],L=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.active=!1,this.size={...Rn},this.cursor=``,this.frame=0,this.face=``,this.colorScheme=globalThis.matchMedia?.(`(prefers-color-scheme: dark)`),this.readFace=()=>{this.face=getComputedStyle(this).getPropertyValue(`--button-face`)},this.pressElsewhere=e=>{let{window:t}=this,n=e.composedPath(),r=n.some(e=>e instanceof Element&&e.localName===`paint-window-title-menu`);t&&!n.includes(t)&&!r&&(this.active=!1)},this.sizer={getBox:()=>({...this.window?.position??{x:0,y:0},...this.size}),setBox:(e,t)=>{this.place(e),t&&this.keepPlace()}}}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
      }

      /*
       * Measured in Windows 95 Paint: one silver row below the title bar,
       * then a sunken edge of 2 pixels around the view: grey and black at
       * the top and the left, white and the light edge colour (at True
       * Color) at the bottom and the right, which cover the corners they
       * share with the others.
       */
      .content {
        box-sizing: border-box;
        padding-top: 1px;
      }

      .edge {
        box-sizing: border-box;
        height: 100%;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
      }

      /* One pixel of the picture on whole pixels of the screen, never blurred. */
      canvas {
        display: block;
        image-rendering: pixelated;
      }
    `}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.readFace(),this.colorScheme?.addEventListener(`change`,this.readFace),this.frame=requestAnimationFrame(()=>this.draw())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.colorScheme?.removeEventListener(`change`,this.readFace),cancelAnimationFrame(this.frame),this.keepPlace(),ur(`thumbnail`,!1)}updated(e){super.updated(e),e.has(`active`)&&ur(`thumbnail`,this.active)}firstUpdated(e){super.firstUpdated(e),this.place(qn(this.drawingContext.view.thumbnailWindow,this.getPicturePlace(),{width:globalThis.innerWidth,height:globalThis.innerHeight}))}getPicturePlace(){let e=this.drawingContext.element?.shadowRoot?.querySelector(`.scroll-container`)?.getBoundingClientRect();return{x:(e?.left??0)+3,y:(e?.top??0)+3}}place({x:e,y:t,width:n,height:r}){this.window&&(this.window.position={x:e,y:t}),this.size={width:n,height:r},this.requestUpdate()}keepPlace(){let e=this.window?.position;e&&this.size.width>0&&(this.drawingContext.view.thumbnailWindow={...e,...this.size})}draw(){this.frame=requestAnimationFrame(()=>this.draw());let{view:e}=this,t=e?.getContext(`2d`),{canvas:n,previewCanvas:r}=this.drawingContext;if(!e||!t||!n)return;let{source:i,target:a}=Wn(Pn(this.drawingContext),{width:n.width,height:n.height},{width:e.width,height:e.height});t.fillStyle=this.face,t.fillRect(0,0,e.width,e.height);let o=Lu(this.drawingContext)?[n,r]:[n];for(let e of o)e&&t.drawImage(e,i.x,i.y,i.width,i.height,a.x,a.y,i.width,i.height)}hide(){Dr(this.drawingContext,!1),D(this)}getPointInWindow({clientX:e,clientY:t}){let n=this.window?.getBoundingClientRect();return{x:e-(n?.left??0),y:t-(n?.top??0)}}onPointerDown(e){if(this.active=!0,e.button!==0){e.stopPropagation();return}let t=Yn(this.getPointInWindow(e),this.size);t&&this.window&&(e.preventDefault(),this.window.setPointerCapture?.(e.pointerId),this.resize={handle:t,start:{x:e.clientX,y:e.clientY},box:{...this.window.position,...this.size}})}onPointerMove(e){let{resize:t}=this;if(t){this.place($n(t.box,t.handle,{x:e.clientX-t.start.x,y:e.clientY-t.start.y}));return}let n=Yn(this.getPointInWindow(e),this.size);this.cursor=n?dn(n):``}endResize(){this.resize&&(this.resize=void 0,this.keepPlace())}onContextMenu(e){e.preventDefault();let{edge:t}=this;t&&e.composedPath().includes(t)&&(this.menuPosition={x:e.clientX,y:e.clientY})}render(){let{width:e,height:t}=this.size,n=Un(this.size),r=this.window?.position;return m`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?inactive="${!this.active}"
        .sizer="${this.sizer}"
        style="${w({transform:r&&`translate(${r.x}px, ${r.y}px)`,width:`${e}px`,height:`${t}px`,cursor:this.cursor})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.endResize}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content"
          style="${w({width:`${n.width+4}px`,height:`${n.height+5}px`})}"
        >
          <div class="edge">
            <canvas width="${n.width}" height="${n.height}"></canvas>
          </div>
        </div>
      </paint-window>
      <paint-context-menu
        label="Thumbnail"
        .entries="${zu}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>
    `}};N([v({type:Object})],L.prototype,`drawingContext`,void 0),N([y()],L.prototype,`active`,void 0),N([y()],L.prototype,`size`,void 0),N([y()],L.prototype,`cursor`,void 0),N([y()],L.prototype,`menuPosition`,void 0),N([b(`paint-window`)],L.prototype,`window`,void 0),N([b(`canvas`)],L.prototype,`view`,void 0),N([b(`.edge`)],L.prototype,`edge`,void 0),L=N([_(`paint-dialog-thumbnail`)],L);var Bu={y:`yes`,n:`no`};function Vu(e,t){if(t===`ok`||e.ctrlKey||e.metaKey)return;let n=$e(e);return n?Bu[n]:void 0}var Hu=class extends g{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`,this.closeDisabled=!1,this.previousFocus=null,this.keys=new tn(this,{cancel:()=>{this.layout!==`yes-no`&&this.onClose(this.layout===`ok`?`ok`:`cancel`)},mnemonic:e=>{let t=Vu(e,this.layout);return t&&(()=>this.onClose(t))},waitsAfterAlt:!1})}static get styles(){return o`
      /*
       * The message box lies in front of everything else, the window of a
       * dialog included: nothing behind it can be pressed while it shows.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      paint-window {
        position: absolute;
        top: 0;

        max-width: 400px;
      }

      paint-window .content {
        margin: 11px;
        display: grid;

        grid-template-columns: auto 1fr;
        grid-row-gap: 17px;
        align-items: center;
      }

      paint-window img.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
      }

      paint-window .prompt {
        grid-column-start: 2;
        grid-column-end: 3;

        white-space: pre-wrap;
      }

      paint-window .buttons {
        grid-row-start: 2;
        grid-row-end: 3;
        grid-column-start: 1;
        grid-column-end: 3;

        display: flex;
        justify-content: center;
      }

      paint-window .buttons paint-button + paint-button {
        margin-left: 6px;
      }
    `}connectedCallback(){super.connectedCallback(),this.previousFocus=x()}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.window?.center(),this.shadowRoot?.querySelector(`paint-button`)?.focus()})}onWindowClose(e){e.stopPropagation(),this.closeDisabled||this.onClose()}render(){return m`
      <paint-window
        caption="${this.title}"
        close
        ?closeDisabled="${this.closeDisabled}"
        style="${w(this.width?{width:`${this.width}px`,"max-width":`none`}:{})}"
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
        @mousedown="${xt}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?m` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?m` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?m` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:m``}getDialogLayout(){if(this.layout===`ok`)return m` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;let e=m`
      <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
        >${_l(`Yes`,`Y`)}
      </paint-button>
      <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
        >${_l(`No`,`N`)}
      </paint-button>
    `;if(this.layout===`yes-no`)return e;if(this.layout===`yes-no-cancel`)return m`
        ${e}
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){let t=this.previousFocus;this.dispatchEvent(new CustomEvent(`close`,{detail:e})),t instanceof HTMLElement&&t.isConnected&&t.focus()}};N([v({type:String})],Hu.prototype,`prompt`,void 0),N([v({type:String})],Hu.prototype,`title`,void 0),N([v({type:String})],Hu.prototype,`icon`,void 0),N([v({type:String})],Hu.prototype,`layout`,void 0),N([v({type:Boolean})],Hu.prototype,`closeDisabled`,void 0),N([v({type:Number})],Hu.prototype,`width`,void 0),N([b(`paint-window`)],Hu.prototype,`window`,void 0),Hu=N([_(`paint-dialog-message-box`)],Hu);var Uu={"common-ok":`Uses what is set in this dialog.`,"common-cancel":`Leaves everything as it was before the dialog opened.`,"common-group":`These choices are explained one by one: use the question mark in the title bar on the one you want to know about.`,"attributes-width":`Sets how wide the picture is, in the chosen unit.`,"attributes-height":`Sets how high the picture is, in the chosen unit.`,"attributes-inches":`Shows the width and the height of the picture in inches.`,"attributes-cm":`Shows the width and the height of the picture in centimeters.`,"attributes-pels":`Shows the width and the height of the picture in pixels.`,"attributes-black-and-white":`Makes a picture with only black and white. Colors that are in the picture are turned into black or white.`,"attributes-colors":`Makes a picture that can have colors.`,"attributes-default":`Enters the size of the screen as the width and the height of the picture.`,"stretch-skew-stretch-horizontal":`Makes the picture or the selection wider or narrower: 100 percent keeps its width, 1 to 99 narrow it, 101 to 500 widen it.`,"stretch-skew-stretch-vertical":`Makes the picture or the selection taller or shorter: 100 percent keeps its height, 1 to 99 shorten it, 101 to 500 heighten it.`,"stretch-skew-skew-horizontal":`Slants the picture or the selection sideways by 0 to 89 degrees. With 0 it stays as it is.`,"stretch-skew-skew-vertical":`Slants the picture or the selection up or down by 0 to 89 degrees. With 0 it stays as it is.`,"flip-rotate-flip-horizontal":`Swaps the left and the right side of the picture or the selection.`,"flip-rotate-flip-vertical":`Swaps the top and the bottom of the picture or the selection.`,"flip-rotate-rotate":`Turns the picture or the selection by 90, 180 or 270 degrees, as chosen below.`,"custom-zoom-current":`The zoom the picture is shown at now, in percent.`,"custom-zoom-zoom-to":`The zoom, in percent, the picture is to be shown at.`},Wu=250,Gu=296,Ku={minWidth:244,sides:30,lineHeight:15,rest:15,textLeft:20},qu=2,Ju=10;function Yu(e){if(!e.length)return;let t=Math.min(...e.map(({x:e})=>e)),n=Math.min(...e.map(({y:e})=>e)),r=Math.max(...e.map(({x:e,width:t})=>e+t)),i=Math.max(...e.map(({y:e,height:t})=>e+t));return{x:t,y:n,width:r-t,height:i-n}}function Xu(e,t,n){return e===void 0?void 0:t.find(({elements:t})=>t.some(t=>n(t,e)))}function Zu(e,t,n){let r=[],i=``;return e.forEach(e=>{let a=i?`${i} ${e}`:e;i&&t(a)>n?(r.push(i),i=e):i=a}),r.push(i),r}function Qu(e,t){let n=e.split(/\s+/).filter(Boolean).join(` `),r=t(n);return r<=Wu?[n]:Zu(n.split(` `),t,r<=Gu?Wu:Gu)}function $u(e){return Math.max(Ku.lineHeight,Math.ceil(e)+3)}function ed(e,t){let n=Math.ceil(Math.max(0,...e));return{width:Math.max(Ku.minWidth,n+Ku.sides),height:Ku.rest+t*e.length}}function td(e,{width:t,height:n},r){let i=t+6,a=n+6,o=e.x-Math.floor(i/2),s=Math.max(qu,Math.min(o,r.width-qu-i)),c=e.y+Ju;return{x:s,y:c+a>r.height-qu?e.y-Ju-a:c}}var nd=e=>e===`part`||e===`field`;function rd(e,t){if(t.type===`key`)return cd(e,t.key,t.shiftKey);let{type:n,button:r,target:i}=t;return e===`shown`?n===`press`?{...rd(`idle`,t),hide:!0}:{state:e,swallow:!1}:e===`held`?n!==`release`||r!==`left`?{state:e,swallow:!1}:{state:i===`help-button`?`question`:`idle`,swallow:!1}:r===`right`?ad(e,n,i):e===`idle`?{state:n===`press`&&i===`help-button`?`held`:`idle`,swallow:!1}:od(n,i)}function id(e){return!!rd(`idle`,e).keepFocus}function ad(e,t,n){let r=e===`question`;return t===`press`&&r&&n===`title-bar`?{state:`idle`,titleMenu:!0,swallow:!0}:t===`press`?n===`part`&&!r?{state:e,keepFocus:!0,swallow:!1}:{state:e,swallow:r}:n===`part`||r&&n===`field`?{state:e,menu:!0,swallow:!0}:{state:e,swallow:r}}function od(e,t){return e===`release`||t===`help-button`?{state:`question`,swallow:!0}:t===`close-button`?{state:`idle`,close:!0,swallow:!0}:nd(t)?{state:`shown`,show:`pressed`,swallow:!0}:{state:`idle`,swallow:!0}}var sd=new Set([`Control`,`Shift`,`Alt`,`Meta`]);function cd(e,t,n){return e===`shown`?sd.has(t)?{state:e,swallow:!1}:{state:`idle`,hide:!0,swallow:!0}:e===`question`?t===`F1`?{state:`shown`,show:`focused`,swallow:!0}:{state:t===`Escape`?`idle`:`question`,swallow:!0}:t===`F1`&&n?{state:`shown`,show:`focused`,swallow:!0}:{state:e,swallow:!1}}var R=(e,...t)=>({key:e,selectors:t}),z=(e,t)=>R(e,`label:has(> input[value="${t}"])`),ld=(e,t)=>R(e,`.buttons > paint-button:nth-of-type(${t})`),ud=(e,t,n)=>[`svg.${n}`,`label.${t}`,`input.${t}`,`span.unit.${t}`].map(t=>R(e,t)),dd={"paint-dialog-attributes":[R(`attributes-width`,`.dimensions > span:nth-of-type(1)`),R(`attributes-width`,`input[name="width"]`),R(`attributes-height`,`.dimensions > span:nth-of-type(2)`),R(`attributes-height`,`input[name="height"]`),z(`attributes-inches`,`inches`),z(`attributes-cm`,`cm`),z(`attributes-pels`,`pels`),z(`attributes-black-and-white`,`black-and-white`),z(`attributes-colors`,`colors`),R(`common-group`,`form > fieldset:nth-of-type(1)`),R(`common-group`,`form > fieldset:nth-of-type(2)`),ld(`common-ok`,1),ld(`common-cancel`,2),ld(`attributes-default`,3)],"paint-dialog-stretch-skew":[...ud(`stretch-skew-stretch-horizontal`,`stretchHorizontal`,`stretch-horizontal`),...ud(`stretch-skew-stretch-vertical`,`stretchVertical`,`stretch-vertical`),...ud(`stretch-skew-skew-horizontal`,`skewHorizontal`,`skew-horizontal`),...ud(`stretch-skew-skew-vertical`,`skewVertical`,`skew-vertical`),R(`common-group`,`.group.stretch`,`.caption.stretch`),R(`common-group`,`.group.skew`,`.caption.skew`),R(`common-ok`,`paint-button.ok`),R(`common-cancel`,`paint-button.cancel`)],"paint-dialog-flip-and-rotate":[z(`flip-rotate-flip-horizontal`,`flip-horizontal`),z(`flip-rotate-flip-vertical`,`flip-vertical`),z(`flip-rotate-rotate`,`rotate`),z(`flip-rotate-rotate`,`90`),z(`flip-rotate-rotate`,`180`),z(`flip-rotate-rotate`,`270`),R(`common-group`,`fieldset`),ld(`common-ok`,1),ld(`common-cancel`,2)],"paint-dialog-custom-zoom":[R(`custom-zoom-current`,`.current-level > span.label`),R(`custom-zoom-current`,`.current-level > span:not(.label)`),...[`1`,`2`,`4`,`6`,`8`].map(e=>z(`custom-zoom-zoom-to`,e)),R(`custom-zoom-zoom-to`,`fieldset`),ld(`common-ok`,1),ld(`common-cancel`,2)]},fd,pd=class extends g{static{fd=this}constructor(...e){super(...e),this.text=``,this.fontsListener=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),document.fonts.addEventListener(`loadingdone`,this.fontsListener)}disconnectedCallback(){super.disconnectedCallback(),document.fonts.removeEventListener(`loadingdone`,this.fontsListener)}static get styles(){return o`
      :host {
        display: contents;
      }

      div {
        position: fixed;
        box-sizing: border-box;
        pointer-events: none;
      }

      div.shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.window {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 235);
        color: black;
        white-space: nowrap;
        /* Inside the black line: the text's first line lies 7 pixels lower. */
        padding: 7px 0 0 ${Ku.textLeft-1}px;
      }

      div.window > div {
        position: static;
      }
    `}render(){let e=this.partBox;if(!e||!this.text)return m``;let{measure:t,lineHeight:n}=this.getMeasure(),r=Qu(this.text,t),i=ed(r.map(t),n),{x:a,y:o}=td(e,i,{width:innerWidth,height:innerHeight}),s=(e,t)=>({left:`${e}px`,top:`${t}px`,width:`${i.width}px`,height:`${i.height}px`});return m`<div
        class="shadow"
        style="${w(s(a+6,o+6))}"
      ></div>
      <div
        class="window"
        role="tooltip"
        style="${w({...s(a,o),"line-height":`${n}px`})}"
      >
        ${r.map(e=>m`<div>${e}</div>`)}
      </div>`}getMeasure(){fd.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=fd.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this),a=$u(Number.parseFloat(r));return e?(e.font=`${t} ${n} ${r} ${i}`,{measure:t=>e.measureText(t).width,lineHeight:a}):{measure:e=>e.length*Number.parseFloat(r)*.5,lineHeight:a}}};N([v()],pd.prototype,`text`,void 0),N([v({attribute:!1})],pd.prototype,`partBox`,void 0),pd=fd=N([_(`paint-help-window`)],pd);var md,hd=({left:e,top:t,width:n,height:r})=>({x:e,y:t,width:n,height:r}),gd=({x:e,y:t},n)=>e>=n.left&&e<n.right&&t>=n.top&&t<n.bottom,_d=md=class extends g{static get styles(){return o`
      :host {
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
      }

      div.catcher {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        cursor: default;
        touch-action: none;
      }

      div.catcher.over-window {
        cursor: none;
      }

      svg.pointer {
        position: fixed;
        shape-rendering: crispEdges;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `}constructor(){super(),this.helpState=`idle`,this.wasInactive=!1,this.focusBeforeMenu=null,this.menuEntries=[{caption:`What's This?`,mnemonic:`W`,helpText:``,instance:{execute:()=>{this.menuPart&&this.show(this.menuPart)}}}],this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=Yt(e=>{e===`press`||C(this)||this.helpState!==`question`&&this.helpState!==`shown`||this.handle({type:`key`,key:`Escape`,shiftKey:!1})})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.()}render(){let e=this.helpState===`question`,t=this.menuPosition?void 0:this.pointer;return m`${e?m`<div
              class="${t?`catcher over-window`:`catcher`}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${e=>e.preventDefault()}"
            ></div>`:``}
      ${e&&t?this.renderPointer(t):``}
      <paint-help-window
        .text="${this.shown?Uu[this.shown.key]:``}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderPointer({x:e,y:t}){return m`<svg
      class="pointer"
      style="${w({left:`${Math.floor(e)}px`,top:`${Math.floor(t)}px`})}"
      viewBox="0 0 22 19"
      width="22"
      height="19"
      aria-hidden="true"
    >
      <path
        fill="#000"
        d="M0,0h1v1H0zM0,1h2v1H0zM0,2h1v11H0zM2,2h1v1H2zM12,2h7v1H12zM3,3h1v1H3zM11,3h3v1H11zM16,3h4v1H16zM4,4h1v1H4zM10,4h3v4H10zM17,4h4v3H17zM5,5h1v1H5zM6,6h1v1H6zM7,7h1v1H7zM17,7h3v1H17zM8,8h1v1H8zM16,8h3v1H16zM9,9h1v1H9zM15,9h3v1H15zM6,10h5v1H6zM14,10h3v3H14zM3,11h1v1H3zM6,11h1v1H6zM2,12h1v1H2zM4,12h1v2H4zM7,12h1v2H7zM0,13h2v1H0zM0,14h1v1H0zM5,14h1v2H5zM8,14h1v2H8zM14,14h3v1H14zM13,15h5v1H13zM6,16h1v2H6zM9,16h1v2H9zM14,16h3v1H14zM7,18h2v1H7z"
      />
      <path
        fill="#fff"
        d="M12,1h7v1H12zM1,2h1v1H1zM11,2h1v1H11zM19,2h1v1H19zM1,3h2v1H1zM10,3h1v1H10zM14,3h2v1H14zM20,3h1v1H20zM1,4h3v1H1zM9,4h1v4H9zM13,4h1v4H13zM16,4h1v4H16zM21,4h1v3H21zM1,5h4v1H1zM1,6h5v1H1zM1,7h6v1H1zM20,7h1v1H20zM1,8h7v1H1zM9,8h5v1H9zM15,8h1v1H15zM19,8h1v1H19zM1,9h8v1H1zM14,9h1v1H14zM18,9h1v1H18zM1,10h5v1H1zM13,10h1v3H13zM17,10h1v3H17zM1,11h2v1H1zM4,11h2v1H4zM1,12h1v1H1zM5,12h2v2H5zM14,13h3v1H14zM6,14h2v2H6zM13,14h1v1H13zM17,14h1v1H17zM12,15h1v1H12zM18,15h1v1H18zM7,16h2v2H7zM13,16h1v1H13zM17,16h1v1H17zM14,17h3v1H14z"
      />
    </svg>`}getDialogRoot(){let e=this.window?.getRootNode();return e instanceof ShadowRoot?e:void 0}isInFront(){let e=this.getDialogRoot()?.host,t=[...e?.parentNode?.children??[]].filter(e=>!(e instanceof md));return!!e&&t[t.length-1]===e}getHit({x:e,y:t}){let n=this.getDialogRoot(),r=(n?.host.getRootNode())?.elementsFromPoint(e,t).find(e=>!(e instanceof md));if(n&&r===n.host)return wt([...n.querySelectorAll(`input:disabled`)],{x:e,y:t},e=>hd(e.getBoundingClientRect()))??n.elementsFromPoint(e,t).find(e=>n.contains(e))}getPartOf(e){let t=this.getDialogRoot();if(!t||!e)return;let n=Xu(e,(dd[t.host.localName]??[]).map(({key:e,selectors:n})=>({key:e,elements:n.map(e=>t.querySelector(e)).filter(e=>!!e)})),(e,t)=>e.contains(t)),r=n&&Yu(n.elements.map(e=>hd(e.getBoundingClientRect())));return n&&r?{key:n.key,box:r}:void 0}getTarget(e){let t=this.getHit(e),n=this.window?.shadowRoot;if(!t)return`outside`;if(n?.host===t){let t=n.elementsFromPoint(e.x,e.y).find(e=>n.contains(e));return t?.closest(`paint-window-title-bar-button[help]`)?`help-button`:t?.closest(`paint-window-title-bar-button[close]`)?`close-button`:t?.closest(`div.title-bar`)?`title-bar`:`face`}return this.getPartOf(t)?t instanceof HTMLInputElement&&t.type===`text`&&!t.disabled?`field`:`part`:`face`}handle(e,t){let n=rd(this.helpState,e),{state:r}=n;if(n.hide&&this.hide(),n.close&&this.window?.onClose(),n.titleMenu&&this.window?.holdTitleMenu(),n.show){let e=this.getPartOf(n.show===`focused`?x():t&&this.getHit(t));e?this.show(e):r=`idle`}return n.menu&&t&&(this.menuPart=this.getPartOf(this.getHit(t)),this.menuPosition=this.menuPart?{...t}:void 0,this.focusBeforeMenu=x(S(this)?.getRootNode()??document)),this.setHelpState(r,t),n}setHelpState(e,t){this.helpState=e,(this.window?.shadowRoot?.querySelector(`paint-window-title-bar-button[help]`))?.toggleAttribute(`pressed`,e===`question`),this.movePointer(t)}movePointer(e){let t=this.window?.getBoundingClientRect();this.pointer=this.helpState===`question`&&e&&t&&gd(e,t)?e:void 0}show(e){this.window&&!this.shown&&(this.wasInactive=this.window.inactive,this.window.inactive=!0),this.shown=e,this.helpState=`shown`}hide(){this.shown&&this.window&&(this.window.inactive=this.wasInactive),this.shown=void 0}get isMenuOpen(){return!!this.menuPosition}get state(){return this.helpState}hasFocus(){let e=x(),t=this.window?.getRootNode();return!!e&&t instanceof ShadowRoot&&t.contains(e)}onCatcherDown(e){e.preventDefault(),(e.button===0||e.button===2)&&this.handle({type:`press`,button:e.button===0?`left`:`right`,target:this.getTarget(vd(e))},vd(e))}onCatcherUp(e){(e.button===0||e.button===2)&&this.handle({type:`release`,button:e.button===0?`left`:`right`,target:this.getTarget(vd(e))},vd(e))}onCatcherMove(e){this.movePointer(vd(e))}handleMenuKey(e){return(this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`))?.handleKey(e)&&this.onMenuClosed(),{state:this.helpState,swallow:!0}}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.menuPart=void 0,this.setHelpState(this.shown?`shown`:`idle`);let e=this.focusBeforeMenu;this.focusBeforeMenu=null,e instanceof HTMLElement&&e.isConnected&&!Et(this,x())&&e.focus({preventScroll:!0})}};N([y()],_d.prototype,`helpState`,void 0),N([y()],_d.prototype,`pointer`,void 0),N([y()],_d.prototype,`shown`,void 0),N([y()],_d.prototype,`menuPosition`,void 0),_d=md=N([_(`paint-window-help`)],_d);var vd=({clientX:e,clientY:t})=>({x:e,y:t}),yd=({button:e})=>({0:`left`,2:`right`})[e],bd=[],xd=(e=qt())=>{let t=[...bd].reverse().find(t=>!!e&&S(t)===e);return t?.isInFront()?t:void 0},Sd=e=>xd(e.composedPath().find(e=>e.localName===`paint-app`)??qt()),Cd=e=>[...new Set([Sd(e),xd()])].filter(e=>!!e);function wd(e){let t=S(e)?.shadowRoot;if(!t)return;let n=document.createElement(`paint-window-help`);n.window=e,t.appendChild(n),bd.push(n)}function Td(e){let t=bd.find(t=>t.window===e);return!!t&&(t.state!==`idle`||t.isMenuOpen)}Kc(Td);function Ed(e){let t=bd.findIndex(t=>t.window===e);t>=0&&(bd[t].remove(),bd.splice(t,1))}addEventListener(`keydown`,e=>{let t=xd();t&&(t.state!==`idle`||t.isMenuOpen||t.hasFocus())&&(t.isMenuOpen?t.handleMenuKey(e):t.handle({type:`key`,key:e.key,shiftKey:e.shiftKey})).swallow&&(e.preventDefault(),e.stopImmediatePropagation())},!0);var Dd=(e,t)=>{for(let n of Cd(e))Od(n,e,t)},Od=(e,t,n)=>{let r=yd(t);if(!r||e.state===`question`)return;let i=vd(t);if(e.isMenuOpen){let a={type:n,button:r,target:e.getTarget(i)};!t.composedPath().includes(e)&&id(a)&&t.preventDefault();return}let a=e.handle({type:n,button:r,target:e.getTarget(i)},i);(a.keepFocus||a.state===`held`)&&t.preventDefault()};addEventListener(`pointerdown`,e=>Dd(e,`press`),!0),addEventListener(`pointerup`,e=>Dd(e,`release`),!0),addEventListener(`contextmenu`,e=>{let t=Sd(e);t?.state!==`question`&&t?.getTarget(vd(e))===`part`&&e.preventDefault()},!0);var kd=class extends g{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        border: 1px solid var(--button-face-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        background-color: var(--button-face);
        display: flex;
        position: absolute;
        z-index: var(--z-index-dialog);
        box-sizing: border-box;
      }

      .wrapper {
        border: 1px solid var(--button-light);
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
        padding: 1px;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      div.title-bar {
        background-color: var(--highlight);
        color: var(--highlight-text);
        height: 18px;
        display: flex;
        font-weight: bold;
        align-items: center;
        box-sizing: border-box;
        padding: 1px 2px;
        margin-bottom: 1px;
      }

      :host([inactive]) div.title-bar {
        background-color: var(--button-dark);
        color: var(--button-face);
      }

      /*
       * A tool window. Measured in Windows 95 Paint, in the Fonts window: the
       * title bar is 15 pixels high, the controls lie right below it, and
       * the close button is 13 by 11 pixels, 2 pixels from its top and its
       * end. The lower and the right edge of the frame cover the corners
       * they share with the upper and the left one. The title is bold in the
       * font of the dialogs' titles, in the same size (in the thumbnail
       * window: capitals 9 pixels high, from the bar's fourth row).
       */
      :host([tool]) {
        border: 0;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light);
      }

      :host([tool]) .wrapper {
        border: 0;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-dark),
          inset 1px 1px var(--button-light);
      }

      :host([tool]) div.title-bar {
        height: 15px;
        padding: 0 2px 0 3px;
        margin-bottom: 0;
      }

      /*
       * A tool window that can be resized. Measured in Windows 95 Paint, in
       * the thumbnail window: its frame is 4 pixels wide, one more silver
       * row and column inside, and the title is cut off where the window is
       * too narrow for it. The windows of the floating tool box and colour
       * box have the same frame.
       */
      :host([tool][sizable]) .wrapper,
      :host([tool][bar]) .wrapper {
        padding: 3px;
        min-width: 0;
      }

      :host([tool][sizable]) span.title {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
      }

      div.title-bar span.title {
        flex: 1;
      }

      paint-window-title-bar-button:last-of-type {
        margin-left: 2px;
      }
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.closeDisabled=!1,this.inactive=!1,this.position={x:100,y:50},this.mousePosition=null,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),this.addEventListener(`pointerdown`,e=>this.onTitlePress(e),{capture:!0}),this.addEventListener(`pointerup`,e=>this.onTitleRelease(e),{capture:!0}),this.moveWindow()}render(){return m`
      <div class="wrapper">
        <div
          class="title-bar"
          @pointerdown="${this.onPointerDown}"
          @contextmenu="${e=>e.preventDefault()}"
        >
          <span class="title">${this.caption}</span>
          ${this.help?m`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?m`<paint-window-title-bar-button
                close
                ?small="${this.hasAttribute(`tool`)}"
                ?disabled="${this.closeDisabled}"
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`:``}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `}connectedCallback(){super.connectedCallback(),this.hasAttribute(`help`)&&wd(this),this.hasAttribute(`tool`)||(zc(this,!0),this.hasAttribute(`role`)||this.setAttribute(`role`,`dialog`),this.setAttribute(`aria-modal`,`true`))}updated(e){super.updated(e),e.has(`caption`)&&this.hasAttribute(`role`)&&this.setAttribute(`aria-label`,this.caption)}disconnectedCallback(){super.disconnectedCallback(),Ed(this),zc(this,!1),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener)}onPointerDown(e){e.button===0&&(this.mousePosition={clientX:e.clientX,clientY:e.clientY})}isOnTitle(e){let t=e.composedPath(),n=this.shadowRoot?.querySelector(`div.title-bar`);return!!n&&t.includes(n)&&!t.some(e=>e instanceof Element&&e.localName===`paint-window-title-bar-button`)}onTitlePress(e){e.button===2&&this.isOnTitle(e)&&Hc(this)?.pressTitle(this)}onTitleRelease(e){e.button===2&&this.isOnTitle(e)&&Hc(this)?.releaseTitle(this,{x:e.clientX,y:e.clientY})}holdTitleMenu(){Hc(this)?.pressTitle(this)}getPlace(){return this.mover?.getPlace()??{...this.position}}setPlace(e,t){this.mover?this.mover.setPlace(e,t):(this.position={...e},this.moveWindow())}onPointerMove({clientX:e,clientY:t}){if(this.mousePosition){({x:e,y:t}=mn({x:e,y:t},{width:innerWidth,height:innerHeight}));let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}onPointerUp(){this.mousePosition=null}center(){let{width:e,height:t}=this.getBoundingClientRect();this.position={x:Math.round((innerWidth-e)/2),y:Math.round((innerHeight-t)/2)},this.moveWindow()}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.closeDisabled||this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};N([v({type:String})],kd.prototype,`caption`,void 0),N([v({type:Boolean})],kd.prototype,`help`,void 0),N([v({type:Boolean})],kd.prototype,`close`,void 0),N([v({type:Boolean})],kd.prototype,`closeDisabled`,void 0),N([v({type:Boolean,reflect:!0})],kd.prototype,`inactive`,void 0),kd=N([_(`paint-window`)],kd);var Ad=`M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z`,jd=class extends g{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint, on the question-mark button and the
       * close button of a dialog: a white line above and left, a black one
       * below and right that covers the corners they share, and a grey
       * line inside it below and right; at True Color the line inside the
       * white one, above and left, is the light edge colour, and the grey
       * line covers the corners it shares with it.
       */
      :host {
        box-sizing: border-box;
        width: 16px;
        height: 14px;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      div.wrapper {
        box-sizing: border-box;
        height: 12px;
        border: 1px solid transparent;
        display: flex;
        justify-content: center;
      }

      /*
       * Measured in Windows 95 Paint, on the question-mark button: pushed,
       * it has a black line above and left, a white one below and right
       * that covers the corners they share, and inside them a grey line
       * above and left and one of the light edge colour (at True Color)
       * below and right that covers theirs.
       */
      :host(:active:hover),
      :host([pressed]) {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-dark);
      }

      :host(:active:hover) svg,
      :host([pressed]) svg {
        margin: 1px 0 0 1px;
      }

      path {
        fill: currentColor;
      }

      /*
       * Measured in Windows 95 Paint, on the greyed close button of the
       * question about black and white: held, it has the lines it has at
       * rest, corners included.
       */
      :host([disabled]:active:hover) {
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([disabled]:active:hover) svg {
        margin: 0;
      }

      :host([disabled]) path.shadow {
        fill: var(--button-light);
      }

      :host([disabled]) path {
        fill: var(--button-dark);
      }

      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: at rest, the line inside the white
       * one is the light edge colour, as on the buttons of the dialogs.
       */
      :host([small]),
      :host([small]:active:hover) {
        width: 13px;
        height: 11px;
        padding: 0;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host([small]:active:hover) {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
      }

      :host([small]) div.wrapper,
      :host([small]:active:hover) div.wrapper {
        height: 11px;
        border: 0;
        justify-content: flex-start;
      }

      :host([small]) svg,
      :host([small]:active:hover) svg {
        margin: 3px 0 0 3px;
      }

      :host([small]:active:hover) svg {
        margin: 4px 0 0 4px;
      }
    `}constructor(){super(),this.help=!1,this.close=!1,this.small=!1,this.disabled=!1,this.pressed=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation(),this.disabled&&e.preventDefault()})}render(){return m` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.help)return m`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close&&this.small)return m`
        <svg viewBox="0 0 6 5" width="6" height="5">
          <path
            d="M0,0h2v1h2V0h2v1H5v1H4v1h1v1h1v1H4V4H2v1H0V4h1V3h1V2H1V1H0V0z"
          />
        </svg>
      `;if(this.close&&this.disabled)return m`
        <svg viewBox="0 0 9 10" width="9" height="10">
          <path class="shadow" transform="translate(1 1)" d="${Ad}" />
          <path d="${Ad}" />
        </svg>
      `;if(this.close)return m`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path d="${Ad}" />
        </svg>
      `}};N([v({type:Boolean})],jd.prototype,`help`,void 0),N([v({type:Boolean})],jd.prototype,`close`,void 0),N([v({type:Boolean,reflect:!0})],jd.prototype,`small`,void 0),N([v({type:Boolean,reflect:!0})],jd.prototype,`disabled`,void 0),N([v({type:Boolean,reflect:!0})],jd.prototype,`pressed`,void 0),jd=N([_(`paint-window-title-bar-button`)],jd);var Md=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function Nd(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function Pd(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function Fd(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function Id(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}function Ld(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}function Rd(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let r=e.key.toLowerCase();if(r in t)return t[r];if(r in n)return n[r];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}var zd={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":Md?173:189,"=":Md?61:187,";":Md?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},B={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},Bd={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},V={16:!1,18:!1,17:!1,91:!1},H={};for(let e=1;e<20;e++)zd[`f${e}`]=111+e;var U=[],Vd=new Map,Hd=new WeakMap,Ud=null,Wd=null,Gd=null,Kd=`all`,qd=new Map,W=e=>zd[e.toLowerCase()]||B[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),Jd=e=>Object.keys(zd).find(t=>zd[t]===e),Yd=e=>Object.keys(B).find(t=>B[t]===e),Xd=e=>{Kd=e||`all`},Zd=()=>Kd||`all`,Qd=()=>U.slice(0),$d=()=>U.map(e=>Jd(e)||Yd(e)||String.fromCharCode(e)),ef=()=>{let e=[];return Object.keys(H).forEach(t=>{H[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>W(e))})})}),e},tf=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},nf=e=>(typeof e==`string`&&(e=W(e)),U.indexOf(e)!==-1),rf=(e,t)=>{let n,r;e||=Zd();for(let t in H)if(Object.prototype.hasOwnProperty.call(H,t))for(n=H[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>pf(e)):r++;Zd()===e&&Xd(t||`all`)};function af(){Vd.clear()}function of(e){let t=Hd.get(e);if(t!==void 0)return t;let n=e.code,r=n?Vd.get(n):void 0,i=r===void 0?Rd(e,zd,B):r;return Hd.set(e,i),i}function sf(e){let t=of(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=W(e.key));let n=U.indexOf(t);if(n>=0&&U.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(U.splice(0,U.length),af()):e.code&&Vd.delete(e.code),(t===93||t===224)&&(t=91),t in V){V[t]=!1;for(let e in B)B[e]===t&&(G[e]=!1)}}var cf=(e,...t)=>{if(e===void 0)Object.keys(H).forEach(e=>{Array.isArray(H[e])&&H[e].forEach(e=>lf(e)),delete H[e]}),pf(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&lf(e)});else if(typeof e==`object`)e.key&&lf(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),lf({key:e,scope:n,method:r,splitKey:`+`})}},lf=({key:e,scope:t,method:n,splitKey:r=`+`})=>{Id(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:W(a);if(!H[o])return;t||=Zd();let s=i.map(W),c=[];H[o]=H[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&Ld(e.key.split(e.splitKey).map(W),s);return r&&c.push(e.element),!r}),c.forEach(e=>pf(e))})};function uf(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&W(t.key)in V;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function df(e,t){let n=H[`*`],r=of(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(G.filter||tf).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!Vd.has(e.code)&&Vd.set(e.code,r),U.indexOf(r)===-1&&r!==229&&U.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=Bd[t];e[t]&&U.indexOf(n)===-1?U.push(n):!e[t]&&U.indexOf(n)>-1?U.splice(U.indexOf(n),1):t===`metaKey`&&e[t]&&(U=U.filter(e=>e in Bd||e===r))}),r in V){V[r]=!0;for(let t in B)Object.prototype.hasOwnProperty.call(B,t)&&(G[t]=e[Bd[B[t]]]);if(!n&&!(r in H))return}for(let t in V)Object.prototype.hasOwnProperty.call(V,t)&&(V[t]=e[Bd[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(U.indexOf(17)===-1&&U.push(17),U.indexOf(18)===-1&&U.push(18),V[17]=!0,V[18]=!0);let i=e.type===`keyup`?U.slice():U,a=V;if(e.type===`keyup`){a={};for(let e in V)Object.prototype.hasOwnProperty.call(V,e)&&(a[e]=V[e])}e.type===`keyup`&&r in V&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&sf(e);let o=Zd();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&uf(e,n[r],o,t,i,a);if(!(r in H))return;let s=H[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(W(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&uf(e,r,o,t,i,a)}}var G=function e(t,n,r){U=[],af();let i=Id(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;if(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`){let e=n;e.scope&&(o=e.scope),e.element&&(s=e.element),e.keyup&&(l=e.keyup),e.keydown!==void 0&&(u=e.keydown),e.capture!==void 0&&(f=e.capture),typeof e.splitKey==`string`&&(d=e.splitKey),e.single===!0&&(p=!0)}for(typeof n==`string`&&(o=n),p&&cf({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=Fd(B,e));let t=e[e.length-1];t=t===`*`?`*`:W(t),t in H||(H[t]=[]),H[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!qd.has(s)){let e=(e=window.event)=>df(e,s),t=(e=window.event)=>{df(e,s),sf(e)};qd.set(s,{keydownListener:e,keyupListenr:t,capture:f}),Nd(s,`keydown`,e,f),Nd(s,`keyup`,t,f)}if(!Ud){let t=t=>{if(t.target===window){U=[],af();for(let e in V)V[e]=!1;for(let t in B)e[t]=!1}};Ud={listener:t,capture:f},Nd(window,`focus`,t,f),Nd(window,`blur`,t,f)}if(!Wd&&typeof document<`u`){let t=()=>{U=[],af();for(let e in V)V[e]=!1;for(let t in B)e[t]=!1},n=t,r=t;document.addEventListener(`fullscreenchange`,n),document.addEventListener(`webkitfullscreenchange`,r),Wd={fullscreen:n,webkit:r}}Gd||(Gd=()=>{U=[],af();for(let e in V)V[e]=!1;for(let t in B)e[t]=!1},Nd(window,`afterprint`,Gd))}};function ff(e,t=`all`){let n=U,r={};for(let e in V)r[e]=V[e];let i={};for(let e in B)i[e]=G[e];let a=Object.values(H).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=W(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{U=s.map(W);for(let e in V)V[e]=U.indexOf(Number(e))!==-1;for(let e in B)G[e]=V[B[e]];Object.keys(H).forEach(n=>{H[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,V[17],V[18],V[16],V[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:V[17]},altKey:{value:V[18]},shiftKey:{value:V[16]},metaKey:{value:V[91]}}),e.keys=U.slice(0),e.method(t,e)}})})}finally{U=n;for(let e in V)V[e]=r[e];for(let e in B)G[e]=i[e]}}function pf(e){let t=Object.values(H).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||qd.size<=0){if(Array.from(qd.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=qd.get(e)||{};t&&n&&(Pd(e,`keyup`,n,r),Pd(e,`keydown`,t,r),qd.delete(e))}),qd.clear(),Object.keys(H).forEach(e=>delete H[e]),Ud){let{listener:e,capture:t}=Ud;Pd(window,`focus`,e,t),Pd(window,`blur`,e,t),Ud=null}Wd&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,Wd.fullscreen),document.removeEventListener(`webkitfullscreenchange`,Wd.webkit),Wd=null),Gd&&=(Pd(window,`afterprint`,Gd),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=qd.get(e)||{};t&&n&&(Pd(e,`keyup`,n,r),Pd(e,`keydown`,t,r),qd.delete(e))}}var mf={getPressedKeyString:$d,setScope:Xd,getScope:Zd,deleteScope:rf,getPressedKeyCodes:Qd,getAllKeyCodes:ef,isPressed:nf,filter:tf,trigger:ff,unbind:cf,keyMap:zd,modifier:B,modifierMap:Bd};for(let e in mf){let t=e;Object.prototype.hasOwnProperty.call(mf,t)&&(G[t]=mf[t])}if(typeof window<`u`){let e=window.hotkeys;G.noConflict=t=>(t&&window.hotkeys===G&&(window.hotkeys=e),G),window.hotkeys=G}var hf=2,gf={NumpadAdd:1,NumpadSubtract:-1},_f={"+":1,"-":-1};function vf(e){return e.ctrlKey||e.altKey||e.metaKey||xf(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:gf[e.code]??0:_f[e.key]??0}function yf(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,hf),!0;default:return!1}}function bf(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}function xf(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}function Sf(e){e.magnifierSize!==1&&e.tool.instance instanceof nc&&(e.tool=yc,e.text.active=!1,ys(e))}function Cf(e){let{canvas:t,context:n,history:r,colors:i,palette:a}=e;if(!t||!n)return;let o=n.getImageData(0,0,t.width,t.height);wi(o.data),n.putImageData(o,0,0),e.blackAndWhite=!0,e.palette=ki(a),e.colors={primary:Oi(i.primary),secondary:Oi(i.secondary)},e.document.dirty=!0,r?.clear(),r?.commit()}function wf(e){e.blackAndWhite=!1,e.palette=[...fi]}function Tf(e){wf(e),e.colors={...di}}function Ef(e){e.blackAndWhite=!0,e.palette=[...gi],e.colors={...di}}function K(e){let t=ii(e);t.tool.instance?.onFinish?.(t)&&t.history?.commit()}function Df(e){let t=ii(e);t.tool.instance?.onCancel?.(t)}var Of=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),kf=Of?Promise.resolve().then(function(){return Pf}):Promise.resolve().then(function(){return zf});async function Af(...e){return(await kf).default(...e)}Of?Promise.resolve().then(function(){return Lf}):Promise.resolve().then(function(){return Bf});var jf=Of?Promise.resolve().then(function(){return Rf}):Promise.resolve().then(function(){return Vf});async function Mf(...e){return(await jf).default(...e)}var Nf=async e=>{let t=await e.getFile();return t.handle=e,t},Pf={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map(Nf));return e[0].multiple?r:r[0]}};function Ff(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return Ff=function(e){this.s=e,this.n=e.next},Ff.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new Ff(e)}var If=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new Ff(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(If(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},Lf={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:If(t,e.recursive,void 0,e.skipDirectory)}},Rf={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?(await e.stream().pipeTo(c),s):`body`in e?(await e.body.pipeTo(c),s):(await c.write(await e),await c.close(),s)}},zf={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},Bf={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},Vf={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}};function Hf(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}var Uf=/\.png$/i,Wf=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;function Gf(e){return Uf.test(e)}function Kf(e){return Gf(e)?e:`${e.replace(Wf,``)}.png`}function qf(e,t,{document:n,element:r}){n.handle=e,n.title=t,D(r)}var Jf=class{async execute(e){if(!e.canvas)return;K(e);let t=await Mf(await Hf(e.canvas),{fileName:Kf(e.document.title),extensions:[`.png`],description:`PNG files`});t&&qf(t,t.name,e)}},Yf=class{async execute(e){K(e),e.canvas&&e.document.handle?await Mf(await Hf(e.canvas),void 0,e.document.handle):await new Jf().execute(e)}};function Xf(e){let{document:t,selection:n}=e;return!t.closing&&(t.dirty||!!n?.pixels)}async function Zf(e){if(!Xf(e))return;let t=await hr(e.element,`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)throw Error(`User cancelled operation.`);t===`yes`&&await new Yf().execute(e)}function Qf(e){if(e.length<30||e[0]!==66||e[1]!==77)return!1;let t=new DataView(e.buffer,e.byteOffset,e.length);return(t.getUint32(14,!0)===12?t.getUint16(24,!0):t.getUint16(28,!0))===1}function $f(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise(t=>{let n=new Image;n.onload=()=>{URL.revokeObjectURL(n.src),t(n)},n.src=URL.createObjectURL(e)})}var ep=[137,80,78,71,13,10,26,10],tp=[73,72,68,82];function np(e){if(e.length<24||!rp(e,0,ep)||!rp(e,12,tp))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}function rp(e,t,n){return n.every((n,r)=>e[t+r]===n)}async function ip(e,{canvas:t,previewCanvas:n,context:r,element:i},a){let o=new Uint8Array(await e.slice(0,30).arrayBuffer()),s=np(o.subarray(0,24));s&&!vr(s.width,s.height)&&await ap(i);let c=await $f(e);return vr(c.width,c.height)||(`close`in c&&c.close(),await ap(i)),t&&n&&r&&(a?.(),t.width=n.width=c.width,t.height=n.height=c.height,r.fillStyle=`white`,r.fillRect(0,0,c.width,c.height),r.drawImage(c,0,0)),Qf(o)}async function ap(e){throw await yr(e),Error(`The image exceeds the supported bitmap size.`)}async function op(e,t,n){K(n);try{await Zf(n)}catch{return}let r=t?await t.getFile():e,i=await ip(r,n,()=>Df(n));n.history?.clear(),n.history?.commit(),n.document.dirty=!1;let a=ii(n);uc(a),i?Ef(a):a.blackAndWhite&&Tf(a),qf(Gf(r.name)?t:void 0,r.name,n)}function sp(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await op(await n.getFile(),n,e)})}function cp({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var lp=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1}clear(){this.stack.length=0,this.stackPointer=-1}commit(){this.push(this.readEntry()),this.updateElement()}commitIfChanged(){let e=this.readEntry();e&&this.isCurrentEntry(e)||this.push(e),this.updateElement()}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry()}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry()}revert(){this.stackPointer>=0&&this.restoreEntry()}readEntry(){let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);return r&&n&&i?{height:r,width:n,imageData:i}:void 0}push(e){if(this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift(),e){let t=this.stack.push(e);this.stackPointer=t-1}}isCurrentEntry({height:e,width:t,imageData:n}){if(this.stackPointer<0)return!1;let r=this.stack[this.stackPointer];if(r.height!==e||r.width!==t)return!1;let i=cp(n),a=cp(r.imageData);for(let e=0;e<i.length;e++)if(i[e]!==a[e])return!1;return!0}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&(r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0)),this.updateElement()}updateElement(){D(this.drawingContext.element)}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}};function up(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`)}function dp(e){e.addEventListener(`dragover`,e=>{e.preventDefault()}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{drawingContext:n}=e,r=[...t.dataTransfer?.items??[]].filter(({kind:e})=>e===`file`);for(let e of r){let t=await e.getAsFileSystemHandle();if(t&&fp(t)){await op(await t.getFile(),t,n);return}}})}function fp(e){return e.kind===`file`}var pp=8192;function mp(e){return vf(e)}function hp(e,t){let n=e=>t>0?e*2:Math.ceil(e/2),r=n(e.width),i=n(e.height);return{x:e.x+Math.trunc((e.width-r)/2),y:e.y+Math.trunc((e.height-i)/2),width:r,height:i}}function gp(e,t){let{selection:n,tool:r}=e;if(!n)return!1;let i=hp(n,t);return Math.max(i.width,i.height)>pp?!0:rc(e)&&!r.instance?.onScaleWhileHeld?.(e)?!1:(Bo(e,!0),(i.width!==n.width||i.height!==n.height)&&Vo(e,i),!0)}var _p=class{canExecute(e){let t=F(e);return t?t.hasSelection():!!e.selection}execute(e){let t=F(e);t?t.clearSelection():e.selection&&e.context&&(qo(e),e.history?.commit())}};async function vp(e,{x:t,y:n,width:r,height:i,pixels:a,mask:o},s){let c=a??e.getImageData(t,n,r,i),l=document.createElement(`canvas`);l.width=r,l.height=i;let u=l.getContext(`2d`),d=u?.createImageData(r,i);if(u&&d){if(d.data.set(c.data),o&&!a){let{r:e,g:t,b:n}=hi(s);o.forEach((r,i)=>{r||d.data.set([e,t,n,255],4*i)})}u.putImageData(d,0,0)}return Hf(l)}var yp=class{canExecute(e){let t=F(e);return t?t.hasSelection():`write`in navigator.clipboard&&!!e.selection}async execute(e){let t=F(e);if(t){await t.copy();return}let{colors:n,context:r,selection:i}=e;r&&i&&await navigator.clipboard.write([new ClipboardItem({"image/png":vp(r,i,n.secondary)})])}},bp=class{canExecute({selection:e}){return!!e}async execute({colors:e,context:t,selection:n}){t&&n&&await Mf(await vp(t,n,e.secondary))}},xp=class{constructor(){this.copy=new yp,this.clearSelection=new _p}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){let t=F(e);t?await t.cut():(await this.copy.execute(e),this.clearSelection.execute(e))}};function Sp(e){Ac(e.tool)&&(e.previousEditingTool=e.tool),e.text.active=!1,ys(e),e.tool!==mc&&e.element?.forgetTool?.(),e.tool=mc}function Cp(e,{canvas:t}){let n=t?.ownerDocument.createElement(`canvas`);if(!n)return;let{width:r,height:i}=e;n.width=r,n.height=i;let a=n.getContext(`2d`);if(a)return a.fillStyle=`white`,a.fillRect(0,0,r,i),a.drawImage(e,0,0),a.getImageData(0,0,r,i)}function wp({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit())}function Tp(e,t,n){let{canvas:r,previewCanvas:i,context:a}=e;if(!r||!i||!a)return;let o=a.getImageData(0,0,r.width,r.height);r.width=i.width=t,r.height=i.height=n,wp(e,!1),a.putImageData(o,0,0)}async function Ep(e,t){let{canvas:n,context:r,previewCanvas:i}=t;if(!n||!r||!i)return;if(K(t),!vr(e.width,e.height)){await yr(t.element);return}let a=Cp(e,t);if(!a)return;let o;if(e.width>n.width||e.height>n.height){let r=await hr(t.element,`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(r!==`yes`&&r!==`no`)return;if(r===`yes`&&(o={width:Math.max(e.width,n.width),height:Math.max(e.height,n.height)},!vr(o.width,o.height))){await yr(t.element);return}}let s=ii(t);s.element?.endText?.(),o&&(Tp(s,o.width,o.height),s.history?.commit()),s.blackAndWhite&&wi(a.data),Sp(s),s.selection={...Pn(s),width:e.width,height:e.height,pixels:a},D(s.element)}var Dp=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=F(e);if(t){await t.paste();return}let n=await navigator.clipboard.read();for(let t of n)for(let n of t.types.filter(e=>/^image\//.test(e)))try{await Ep(await $f(await t.getType(n)),e);return}catch(e){console.error(`Clipboard API paste error`,e)}}},Op=class{async execute(e){let t;try{t=await Af()}catch(t){throw F(e)?.blockKeys(),t}await Ep(await $f(t),e)}},kp=class{canExecute(e){return e&&F(e)?!1:e?.history?.canRedo()??!1}execute(e){e&&(K(e),e.history?.canRedo()&&e.history.redo())}},Ap=class{execute(e){let t=F(e);if(t){t.selectAll();return}if(!e.canvas)return;K(e),Sp(e);let{width:n,height:r}=e.canvas;e.selection={x:0,y:0,width:n,height:r},D(e.element)}},jp={caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new class{canExecute(e){return e&&F(e)?!0:(e?.tool.instance?.isDrawing?.(e)??!1)||(e?.history?.canUndo()??!1)}execute(e){let t=e&&F(e);if(t){t.undo();return}let n=e?.tool.instance;e&&(n?.onUndo?n.onUndo(e):n?.onCancel?.(e))||e?.history?.undo()}}},Mp={caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new xp},Np={caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new yp},Pp={caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new Dp},Fp={caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new _p},Ip={caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new Ap},Lp={caption:`Copy To...`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new bp},Rp={caption:`Paste From...`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new Op},zp={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[jp,{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new kp},{separator:!0},Mp,Np,Pp,Fp,Ip,{separator:!0},Lp,Rp]},Bp=class{async execute(e){try{e.selection?.pixels&&K(e),e.element?.endText?.(),await Zf(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},Vp=class{canExecute({selection:e,text:t}){return!e&&!t?.active}execute(e){K(e),wp(e)}},Hp=class{async execute(e){try{K(e),await Zf(e),Df(e);let t=ii(e),n=t.colors.secondary;t.blackAndWhite=!1,t.palette=[...fi],t.colors={...di,secondary:n},uc(t);let{width:r,height:i}=Sr();Tp(t,r,i),t.history?.clear(),new Vp().execute(t),t.colors={...di},t.document.dirty=!1,qf(void 0,jc,t)}catch{}}},Up=class{async execute(e){K(e);let t=await Af({extensions:[`.png`],description:`PNG Files`});await op(t,t.handle,e)}},Wp=class{execute(e){K(e),window.print()}},Gp=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await Hf(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},Kp={caption:`File`,mnemonic:`F`,helpText:``,entries:[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new Hp},{caption:`Open...`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new Up},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new Yf},{caption:`Save As...`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new Jf},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new Wp},{caption:`Page Setup...`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new Wp},{caption:`Print...`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new Wp},{separator:!0},{caption:`Send...`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new Gp},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0},{caption:`Recent File`,instance:null,helpText:`Opens this document.`},{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new Bp}]},qp={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new class{execute(e){mr(e.element,`paint-dialog-about`)}}}]},Jp=class{async execute(e){K(e);let{previewCanvas:t,context:n,element:r}=e;if(!t||!n)return;let{canvas:i}=n;this.unit??=dl();let a=await mr(r,`paint-dialog-attributes`,{fields:el({width:i.width,height:i.height},this.unit),color:e.blackAndWhite?`black-and-white`:`colors`,keepUnit:e=>this.keepUnit(e)});if(!a)return;this.keepUnit(a.unit);let{width:o,height:s}=a;if(!this.isValidValue(o)||!this.isValidValue(s)){await hr(r,`Bitmaps must be greater than one pixel on a side.`,`warning`,`Paint`);return}if(!vr(o,s)){await yr(r);return}let c=a.color===`black-and-white`&&!e.blackAndWhite?await Xp(r):void 0;(o!==i.width||s!==i.height)&&(Tp(e,o,s),e.history?.commit(),Cr({width:o,height:s}));let l=ii(e);c===`yes`?Cf(l):a.color===`colors`&&l.blackAndWhite&&wf(l),D(l.element)}keepUnit(e){this.unit=e,fl(e)}isValidValue(e){return isFinite(e)&&e>0}},Yp=497;function Xp(e){return mr(e,`paint-dialog-message-box`,{prompt:`Converting to black and white cannot be undone.  This action affects the current file and may cause some loss of color information.
Do you want to continue?`,icon:`warning`,title:`Paint`,layout:`yes-no`,closeDisabled:!0,width:Yp})}var Zp=class{execute(e){let{selection:t}=e;if(t||K(e),t?.pixels){let{data:n}=t.pixels;for(let e=0;e<n.length;e++)e%4!=3&&(n[e]=255-n[e]);D(e.element);return}let{canvas:n,context:r,history:i}=e;if(r&&n){let e=r.globalCompositeOperation;r.globalCompositeOperation=`difference`,r.fillStyle=`white`,t?r.fillRect(t.x,t.y,t.width,t.height):r.fillRect(0,0,n.width,n.height),r.globalCompositeOperation=e,i?.commit()}}};function Qp(e){return e.action===`rotate`&&e.param!==180}function $p(e,t,n){let r=sm(t,n),i=e.createImageData(r.width,r.height);return am(lm(t.data),t,n,lm(i.data)),i}function em(e,t,n){let r=new Uint8Array(e.length);return am(e,t,n,r),r}function tm(e,{width:t,height:n}){let r=Math.max(0,e.x),i=Math.max(0,e.y),a={x:r,y:i,width:Math.min(t,e.x+e.width)-r,height:Math.min(n,e.y+e.height)-i},{mask:o}=e;if(!o)return a;let s=new Uint8Array(a.width*a.height);for(let t=0;t<a.height;t++){let n=(t+i-e.y)*e.width+r-e.x;s.set(o.subarray(n,n+a.width),t*a.width)}return{...a,mask:s}}function nm(e,{width:t,height:n},r){let i=sm({width:t,height:n},r),a=new Uint8Array(i.width*i.height);return a.forEach((o,s)=>{let c=s%i.width,l=Math.floor(s/i.width);r.action===`rotate`&&r.param===270&&(c=i.width-1-c,l=i.height-1-l),a[s]=c<t&&l<n?e[l*t+c]:0}),a}function rm(e,t){let n=e.map(({x:e})=>e),r=e.map(({y:e})=>e),i=Math.min(...n),a=Math.min(...r),o={width:Math.max(...n)-i+1,height:Math.max(...r)-a+1},s=om(cm(t),sm(o,t));return e.map(({x:e,y:t})=>{let n=s(e-i,t-a);return{x:i+n.x,y:a+n.y}})}function im(e,t){if(!Qp(t))return{...e};let{x:n,y:r,width:i,height:a}=e,o=n+Math.floor(i/2),s=r+Math.floor(a/2);return{x:o-Math.floor(a/2),y:s-Math.floor(i/2),width:a,height:i}}function am(e,t,n,r){let i=sm(t,n).width,a=om(n,t);for(let n=0;n<r.length;n++){let o=a(n%i,Math.floor(n/i));r[n]=e[o.y*t.width+o.x]}}function om(e,{width:t,height:n}){return e.action===`flip`?e.param===`horizontal`?(e,n)=>({x:t-1-e,y:n}):(e,t)=>({x:e,y:n-1-t}):e.param===90?(e,t)=>({x:t,y:n-1-e}):e.param===180?(e,r)=>({x:t-1-e,y:n-1-r}):(e,n)=>({x:t-1-n,y:e})}function sm({width:e,height:t},n){return Qp(n)?{width:t,height:e}:{width:e,height:t}}function cm(e){return Qp(e)?{action:`rotate`,param:e.param===90?270:90}:e}function lm(e){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var um=class e{async execute(t){t.selection||K(t);let n=await mr(t.element,`paint-dialog-flip-and-rotate`);if(!n)return;let r=ii(t);r.selection?(e.changeSelection(r,n),D(r.element)):e.changePicture(r,n)}static changeSelection(t,n){let{canvas:r,context:i,history:a,selection:o}=t;if(!o||!i)return;let s=Qp(n);o.mask&&!o.pixels&&!s?e.changeAreaPicture(t,n):(!o.pixels&&s&&(a?.commit(),o.mask&&r&&Object.assign(o,tm(o,r))),Bo(t,!1),o.pixels&&(o.mask&&s?e.turnArea(t,n):(o.mask&&=em(o.mask,o,n),o.path&&=rm(o.path,n),o.pixels=$p(i,o.pixels,n),Object.assign(o,im(o,n)))))}static changeAreaPicture(e,t){let{canvas:n,context:r,history:i,selection:a}=e;if(!n||!r||!a)return;let{x:o,y:s,width:c,height:l}=tm(a,n),u=r.getImageData(o,s,c,l);r.putImageData($p(r,u,t),o,s),i?.commit()}static turnArea(e,t){let{context:n,selection:r}=e;n&&r?.pixels&&r.mask&&(r.mask=nm(r.mask,r,t),r.path&&t.action===`rotate`&&t.param===270&&(r.path=rm(r.path,{action:`rotate`,param:180})),r.pixels=$p(n,r.pixels,t),Object.assign(r,im(r,t)))}static changePicture(e,t){let{canvas:n,context:r,history:i,previewCanvas:a}=e;if(!n||!r||!a||!i)return;let o=$p(r,r.getImageData(0,0,n.width,n.height),t);Qp(t)&&(n.width=a.width=o.width,n.height=a.height=o.height),r.putImageData(o,0,0),i.commit()}};function dm(e,t){return e+Math.trunc(e*(t-100)/100)}function fm(e,t){return Math.round(e*xm(t))}function pm(e,t,n){let r=n?e-1:e+1;return Array.from({length:e},(e,n)=>Math.round((r-n)*xm(t)))}function mm(e,t,n,r,i){let{width:a,height:o}=gm(t,n,r),s=e.createImageData(a,o),c=bm(s);return ym(c,a,i),_m(bm(t),t.width,c,a,n,r),s}function hm(e,t,n,r){let{width:i,height:a}=gm(t,n,r),o=new Uint8Array(i*a);for(let n=0;n<t.height;n++){let r=n*t.width;o.set(e.subarray(r,r+t.width),n*i)}return o}function gm({width:e,height:t},n,r){let i=fm(n?t:e,r);return n?{width:e+i,height:t}:{width:e,height:t+i}}function _m(e,t,n,r,i,a){let o=e.length/t,s=n.length/r,c=pm(i?o:t,a,i);for(let a=0;a<o;a++)for(let o=0;o<t;o++){let l=i?o+c[a]:o,u=i?a:a+c[o];u<s&&(n[u*r+l]=e[a*t+o])}}function vm(e,t,n){return{x:e.x+Math.trunc((e.width-t)/2),y:e.y+Math.trunc((e.height-n)/2),width:t,height:n}}function ym(e,t,n){let r=({r:e,g:t,b:n})=>new Uint32Array(new Uint8Array([e,t,n,255]).buffer)[0];if(typeof n!=`function`)e.fill(r(n));else for(let i=0;i<e.length;i++)e[i]=r(n(i%t,Math.floor(i/t)))}function bm({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function xm(e){return Math.tan(e*Math.PI/180)}var Sm=class e{async execute(t){t.selection||(t.element?.endText?.(),K(t));let n=await mr(t.element,`paint-dialog-stretch-skew`);if(!n)return;let r=ii(t);r.selection?await e.changeSelection(r,n):await e.changePicture(r,n),D(r.element)}static async changeSelection(t,n){let{colors:r,context:i,selection:a}=t;if(!a||!i)return;let o=n.stretchHorizontal?dm(a.width,n.percent):a.width,s=n.stretchHorizontal?a.height:dm(a.height,n.percent);if(o!==a.width||s!==a.height){if(!await e.fits(t,o,s))return;Vo(t,{...a,width:o,height:s})}let{skewHorizontal:c,degrees:l}=n,u=fm(c?a.height:a.width,l);if(!(l>0&&await e.fits(t,a.width+(c?u:0),a.height+(c?0:u)))||(Bo(t,!1),!a.pixels))return;a.mask&&=hm(a.mask,a,c,l);let d=gm(a.pixels,c,l),f=vm(a,d.width,d.height);a.pixels=mm(i,a.pixels,c,l,ji(r.secondary,t)),a.leftOutWhite=void 0,Object.assign(a,f)}static async changePicture(t,n){let{canvas:r,colors:i,context:a}=t;if(!r||!a)return;let o=n.stretchHorizontal?dm(r.width,n.percent):r.width,s=n.stretchHorizontal?r.height:dm(r.height,n.percent);if(o!==r.width||s!==r.height){if(!await e.replacePicture(t,o,s,e=>Lo(a,e,o,s,t.blackAndWhite)))return;Cr({width:o,height:s})}if(n.degrees>0){let{skewHorizontal:o,degrees:s}=n,c=ji(i.secondary,t),l=fm(o?r.height:r.width,s);await e.replacePicture(t,r.width+(o?l:0),r.height+(o?0:l),e=>mm(a,e,o,s,c))}}static async fits({element:e},t,n){return vr(t,n)?!0:(await yr(e),!1)}static async replacePicture(t,n,r,i){let{canvas:a,context:o,history:s}=t;if(!a||!o||!await e.fits(t,n,r))return!1;let c=i(o.getImageData(0,0,a.width,a.height));return Tp(t,c.width,c.height),o.putImageData(c,0,0),s?.commit(),!0}},Cm={caption:`Flip/Rotate...`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new um},wm={caption:`Stretch/Skew...`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`,instance:new Sm},Tm={caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new Zp},Em={caption:`Image`,mnemonic:`I`,helpText:``,entries:[Cm,wm,Tm,{caption:`Attributes...`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new Jp},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new Vp}]},Dm=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await Mf(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},Om=class{async execute(e){try{let t=await Af({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer();this.readPalette(n).forEach((e,n)=>t.palette[n]=e),D(t.element)}catch{await hr(t.element,`${e.name}\nPaint cannot open this file.\nThis file is not in the correct format.`,`warning`,`Paint`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r.slice(0,26)}},km=class{isChecked({drawOpaque:e}){return e}execute(e){e.drawOpaque=!e.drawOpaque,D(e.element)}},Am={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors...`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{execute(e){e.element?.dispatchEvent(new CustomEvent(`edit-color`))}}},{caption:`Get Colors...`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new Om},{caption:`Save Colors...`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new Dm},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new km}]},jm=class{async execute(e){let t=await mr(e.element,`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize?(cc(e,t.magnifierSize),D(e.element)):F(e)?.releaseKeys()}},Mm=class{canExecute(e){return e.magnifierSize!==4}execute(e){cc(e,4),D(e.element)}},Nm=class{canExecute(e){return e.magnifierSize!==1}execute(e){cc(e,1),D(e.element)}},Pm=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){if(e.text.showToolbar=!e.text.showToolbar,ys(e),D(e.element),e.view.textToolbar){let t=e.element?.getRootNode();requestAnimationFrame(()=>t?.querySelector(`paint-dialog-text-toolbar`)?.focus())}}},Fm=class{async execute(e){let{canvas:t,selection:n}=e;if(!t)return;if(F(e)?.blockKeys(),!n?.pixels){await t.requestFullscreen();return}let{view:r,discard:i}=this.createView(e,t);try{await r.requestFullscreen()}catch(e){throw i(),e}}createView(e,t){let{ownerDocument:n}=t,r=n.createElement(`canvas`);r.width=t.width,r.height=t.height,r.style.imageRendering=`pixelated`;let i=r.getContext(`2d`);i?.drawImage(t,0,0),Uo({...e,context:i});let a=!1,o=()=>{n.exitFullscreen().catch(()=>{})},s=e=>{e.repeat||(a=!0,o())},c=()=>{n.removeEventListener(`keydown`,s,!0),n.removeEventListener(`pointerdown`,s,!0),r.remove()};return n.addEventListener(`keydown`,s,!0),n.addEventListener(`pointerdown`,s,!0),r.addEventListener(`fullscreenchange`,()=>{n.fullscreenElement===r?a&&o():c()}),Jt(r,t),n.body.append(r),{view:r,discard:c}}},Im=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,D(e.element)}},Lm=class{isChecked({view:{toolBox:e}}){return e}execute(e){ti(e,`toolBox`,!e.view.toolBox),D(e.element)}},Rm=class{isChecked({view:{colorBox:e}}){return e}execute(e){ti(e,`colorBox`,!e.view.colorBox),D(e.element)}},zm=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,D(e.element)}},Bm={caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new Pm},Vm=[Kp,zp,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new Lm},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new Rm},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new Im},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new Nm},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new Mm},{caption:`Custom...`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new jm},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new zm},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`,instance:new Ru}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new Fm},Bm]},Em,Am,qp],Hm=[Mp,Np,Pp,Fp,Ip,{separator:!0},Lp,Rp,{separator:!0},{...Cm,mnemonic:`R`},wm,Tm],Um=`For Help, click Help Topics on the Help Menu.`,Wm=class extends g{static get styles(){return o`
      :host {
        --button-face: rgb(192 192 192);
        /*
         * The system's light colour of 3D edges, between the face and the
         * white of --button-light. Measured in Windows 95 Paint at True
         * Color: the outer upper and left line of windows, menus, the arrows
         * and the thumb of scroll bars and the arrows of combo boxes, the
         * inner upper and left line of push buttons and of title bar buttons
         * (their inner lower and right line while they are pushed), the
         * inner lower and right line of fields, of the picture's frame and
         * of the thumbnail's picture, and the light part of the inner ring
         * of option buttons. A screen of 256 colours shows the face colour
         * there instead.
         */
        --button-face-light: rgb(223 223 223);
        --button-light: white;
        --button-dark: rgb(128 128 128);
        --button-darker: black;
        --button-text: black;
        --canvas: rgb(128 128 128);
        --disabled-text: rgb(128 128 128);
        --highlight: rgb(0 0 128);
        --highlight-text: white;
        --highlight-disabled-text: rgb(128 128 128);
        --disabled-text-backdrop: white;
        --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWP4f4DhwH8ACoADf16N/DIAAAAASUVORK5CYII=');

        --z-index-menu: 10;
        --z-index-dialog: 20;

        font-family:
          -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica,
          Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji',
          'Segoe UI Symbol';
        font-size: 9pt;

        display: inline-flex;
        flex-direction: column;
        background-color: var(--canvas);
        color: var(--button-text);
        isolation: isolate;

        user-select: none;
        -webkit-user-select: none;
        cursor: default;

        -webkit-tap-highlight-color: transparent;
      }

      @media (prefers-color-scheme: dark) {
        :host {
          --button-face: rgb(64 64 64);
          /* Not measured: the dark scheme keeps the face colour here. */
          --button-face-light: rgb(64 64 64);
          --button-light: rgb(128 128 128);
          --button-dark: rgb(32 32 32);
          --button-text: white;
          --canvas: rgb(32 32 32);
          --disabled-text: rgb(64 64 64);
          --highlight: rgb(0 0 128);
          --highlight-text: white;
          --highlight-disabled-text: rgb(128 128 128);
          --disabled-text-backdrop: rgb(192 192 192);
          --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWNocGBwaAAABIYBga3c92oAAAAASUVORK5CYII=');
        }
      }

      @media print {
        * {
          display: none;
        }

        paint-canvas {
          display: block;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
        }
      }

      div {
        overflow: hidden;
        flex: 1;
        display: flex;
      }

      div > paint-canvas {
        flex: 1;
      }

      div > paint-tool-bar {
        width: 57px;
        min-width: 57px;
      }

      paint-tool-bar {
        display: flex;
        flex-direction: column;
      }

      paint-tool-bar.color-box {
        height: 49px;
        justify-content: space-between;
      }

      paint-tool-bar.color-box paint-color-box {
        margin-top: 7px;
      }

      /*
       * Measured in Windows 95 Paint: docked at the top, the colour box's row
       * begins with the line of grey and white below the menu bar, and its
       * content lies 2 rows below it as at the bottom below the line there.
       */
      paint-tool-bar.color-box.top {
        justify-content: flex-start;
      }

      /*
       * Measured in Windows 95 Paint: docked at the right, the tool box is
       * the left one moved over, but its lines at the top and at the bottom
       * lie one column further right.
       */
      paint-tool-bar.right paint-ruler {
        position: relative;
        left: 1px;
      }

      paint-ruler {
        z-index: 1;
      }

      paint-tool-box {
        margin-top: -2px;
        flex: 1;
      }
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=Um,this.isMenuBarActive=!1,this.drawingContext=Mc(),this.beforeUnloadListener=e=>this.onBeforeUnload(e),this.keyDownListener=e=>this.onKeyDown(e),this.resizeListener=()=>this.requestUpdate(),this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=Um,this.drawingContext.history=new lp(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{this.helpText=e.detail??Um})),this.addEventListener(`menu-bar-active`,(e=>{this.isMenuBarActive=e.detail})),this.addEventListener(`coordinate`,(e=>{this.isMenuBarActive||(this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``)})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;Sf(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`open-context-menu`,(e=>{this.shadowRoot?.querySelector(`paint-menu-bar`)?.close(),this.selectionMenuPosition=e.detail})),this.addEventListener(`close-context-menu`,()=>{this.selectionMenuPosition=void 0}),this.addEventListener(`canvas-ready`,()=>sp(this.drawingContext)),dp(this),this.registerHotkeys(Vm)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&G(up(e.shortcut),()=>!C(this)||(!T(this)&&!rc(this.drawingContext)&&!F(this.drawingContext)?.keepsShortcuts()&&this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return this.dispatchTitleChangeEvent(),m`
      <paint-menu-bar
        .entries="${Vm}"
        .drawingContext="${this.drawingContext}"
      ></paint-menu-bar>
      ${this.renderDockedColorBox(`top`)}
      <div>
        ${this.renderDockedToolBox(`left`)}
        <paint-canvas .drawingContext="${this.drawingContext}"></paint-canvas>
        ${this.renderDockedToolBox(`right`)}
      </div>
      ${this.renderDockedColorBox(`bottom`)}
      ${this.drawingContext.view.statusBar?m` <paint-status-bar
            helpText="${this.helpText}"
            coordinateText="${this.coordinateText}"
            areaText="${this.areaText}"
          ></paint-status-bar>`:``}
      ${this.drawingContext.view.textToolbar?m` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
      ${this.renderFloatingBar(`toolBox`)}
      ${this.renderFloatingBar(`colorBox`)}
      ${Er(this.drawingContext)?m` <paint-dialog-thumbnail
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-thumbnail>`:``}
      <paint-context-menu
        label="Selection"
        .entries="${Hm}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `}isDockedAt(e,t){let{view:n}=this.drawingContext,r=n[jr(e)];return n[e]&&r.docked&&r.side===t}renderDockedToolBox(e){return this.isDockedAt(`toolBox`,e)?m` <paint-tool-bar
          class="${e}"
          @pointerdown="${e=>fu(this,`toolBox`,e)}"
        >
          <paint-ruler></paint-ruler>
          <paint-tool-box
            .drawingContext="${this.drawingContext}"
            style="${w({"margin-top":`${lu(this,`toolBox`)-2}px`})}"
          ></paint-tool-box>
          <paint-ruler></paint-ruler>
        </paint-tool-bar>`:``}renderDockedColorBox(e){return this.isDockedAt(`colorBox`,e)?this.renderColorRow(e):``}renderColorRow(e){let t=m`<paint-color-box
      .drawingContext="${this.drawingContext}"
      style="${w({"margin-left":`${lu(this,`colorBox`)}px`})}"
    ></paint-color-box>`,n=m`<paint-ruler></paint-ruler>`;return m` <paint-tool-bar
      class="color-box ${e}"
      @pointerdown="${e=>fu(this,`colorBox`,e)}"
    >
      ${e===`top`?[n,t]:[t,n]}
    </paint-tool-bar>`}renderFloatingBar(e){let{view:t}=this.drawingContext;return t[e]&&!t[jr(e)].docked?m`<paint-dialog-floating-bar
          .bar="${e}"
          .drawingContext="${this.drawingContext}"
        ></paint-dialog-floating-bar>`:``}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){Xf(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){if(!C(this)||T(this))return;let t=mp(e);if(t!==0&&gp(this.drawingContext,t)){e.preventDefault(),D(this);return}let n=vf(e);n!==0&&yf(this.drawingContext,n)&&(e.preventDefault(),this.drawingContext.shiftKey=e.shiftKey,D(this))}connectedCallback(){super.connectedCallback(),window.addEventListener(`beforeunload`,this.beforeUnloadListener),window.addEventListener(`keydown`,this.keyDownListener),window.addEventListener(`resize`,this.resizeListener),Gt(this)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`beforeunload`,this.beforeUnloadListener),window.removeEventListener(`keydown`,this.keyDownListener),window.removeEventListener(`resize`,this.resizeListener),Kt(this)}};N([y()],Wm.prototype,`areaText`,void 0),N([y()],Wm.prototype,`coordinateText`,void 0),N([y()],Wm.prototype,`helpText`,void 0),N([y()],Wm.prototype,`drawingContext`,void 0),N([y()],Wm.prototype,`selectionMenuPosition`,void 0),Wm=N([_(`paint-app`)],Wm);var Gm=class extends g{constructor(...e){super(...e),this.thin=!1}static get styles(){return o`
      :host {
        --width: 3px;
        position: fixed;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
        mix-blend-mode: difference;
      }

      :host([thin]) {
        --width: 1px;
      }

      div {
        position: absolute;
        /* White on the pixels whose column and row add up to an odd number,
           counted on the page. */
        background: conic-gradient(
            white 25%,
            transparent 0 50%,
            white 0 75%,
            transparent 0
          )
          0 0 / 2px 2px fixed;
      }

      :host([thin]) div {
        background: white;
      }

      .top,
      .bottom {
        left: 0;
        right: 0;
        height: var(--width);
      }

      .top {
        top: 0;
      }

      .bottom {
        bottom: 0;
      }

      .left,
      .right {
        top: var(--width);
        bottom: var(--width);
        width: var(--width);
      }

      .left {
        left: 0;
      }

      .right {
        right: 0;
      }
    `}updated(e){super.updated(e);let{box:t,style:n}=this;n.setProperty(`display`,t?``:`none`),n.setProperty(`left`,`${t?.x??0}px`),n.setProperty(`top`,`${t?.y??0}px`),n.setProperty(`width`,`${t?.width??0}px`),n.setProperty(`height`,`${t?.height??0}px`)}render(){return m`<div class="top"></div>
      <div class="right"></div>
      <div class="bottom"></div>
      <div class="left"></div>`}};N([v({type:Object})],Gm.prototype,`box`,void 0),N([v({type:Boolean,reflect:!0})],Gm.prototype,`thin`,void 0),Gm=N([_(`paint-bar-outline`)],Gm);var Km=class extends g{static get styles(){return o`
      :host,
      * {
        box-sizing: border-box;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the line inside the white
       * one, above and left, is the light edge colour; the grey line below
       * and right covers the corners it shares with it. With the focus it
       * lies one line further in; held, the button has none.
       */
      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        box-shadow: inset 1px 1px var(--button-face-light);

        width: 75px;
        height: 23px;
      }

      div.inline-border {
        width: 100%;
        height: 100%;

        padding: 2px;

        border: 1px solid transparent;
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
      }

      div.focus-border {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the default button (the
       * attribute "default", see setDefaultButton()) has the black outer
       * line of a focused one, without the dotted rectangle. Inside the black
       * line, white above and left and 808080 below and right, the white
       * covering the corners they share; inside the white line, above and
       * left, the light edge colour, under the 808080.
       */
      :host(:focus),
      :host([default]) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host(:focus) div.inline-border,
      :host([default]) div.inline-border {
        border-color: transparent;

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: held, by the mouse or by
       * the space bar, the button has the black outer line and inside it one
       * line of 808080 on all four sides; the caption lies one pixel further
       * right and down, the dotted rectangle stays where it was. A button
       * that loses the focus while the mouse button is held on it is drawn
       * at rest.
       */
      :host(:focus:active:hover),
      :host([pushed]) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
        box-shadow: none;
      }

      :host(:focus:active:hover) div.inline-border,
      :host([pushed]) div.inline-border {
        border-color: var(--button-dark);
        box-shadow: none;

        padding-right: 2px;
        padding-bottom: 2px;
      }

      /*
       * Room of two pixels above and left of the centred caption and none
       * below and right moves it by one whole pixel each way.
       */
      :host(:focus:active:hover) div.focus-border,
      :host([pushed]) div.focus-border {
        padding: 2px 0 0 2px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `}get spaceHeld(){return this.hasAttribute(`pushed`)}constructor(){super(),this.pressLost=!1,this.addEventListener(`keydown`,e=>{[`Enter`,`NumpadEnter`].includes(e.code)?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):e.code===`Space`&&(e.preventDefault(),this.toggleAttribute(`pushed`,!this.matches(`:active`)))}),this.addEventListener(`keyup`,e=>{e.code===`Space`&&this.spaceHeld?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):dt(e.key)&&this.forgetSpace()}),this.addEventListener(`blur`,()=>{this.forgetSpace(),this.pressLost=this.matches(`:active`)}),this.addEventListener(`pointerdown`,()=>{this.pressLost=ut(this.getRootNode(),this)}),this.addEventListener(`click`,e=>{this.pressLost&&e.isTrusted&&e.stopImmediatePropagation(),this.pressLost=!1},{capture:!0})}forgetSpace(){this.removeAttribute(`pushed`)}render(){return m` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};Km=N([_(`paint-button`)],Km);function qm(e,t,n){e?.onDragCancel?.(t,n)||(e?.onCancel?.(t),O(t.previewContext),t.history?.revert())}var Jm={right:`ew-resize`,bottom:`ns-resize`,corner:`nwse-resize`};function Ym(e){return e===`right`||e===`bottom`||e===`corner`?e:void 0}function Xm(e){return Math.floor((e-1)/2)}function Zm(e,t){return Math.floor(t.x)!==Math.floor(e.x)||Math.floor(t.y)!==Math.floor(e.y)}function Qm(e,t,n){return{x:e.x+n.x-t.x,y:e.y+n.y-t.y}}function $m(e,t,n,r){let i=Math.floor(n.x/r),a=Math.floor(n.y/r);return eh(e,{width:e===`bottom`?t.width:i,height:e===`right`?t.height:a})}function eh(e,t){let n=th(t.width,1,gr),r=th(t.height,1,gr);if(n*r<=67108864)return{width:n,height:r};if(e===`corner`){let e=Math.sqrt(_r/(n*r));n=Math.max(1,Math.floor(n*e))}return e===`bottom`||e===`corner`?r=Math.min(r,Math.floor(_r/n)):n=Math.floor(_r/r),{width:n,height:r}}function th(e,t,n){return Math.max(t,Math.min(n,e))}var nh={across:2,along:2};function rh(e,t,n){return Math.round(e*t/n)}function ih(e,t,n,r){let i={position:e/r,visible:Math.floor(t/r),content:Math.ceil(n/r)};return n>t&&e>=n-t-.5?{...i,position:ah(i)}:i}function ah({visible:e,content:t}){return Math.max(0,t-e)}function oh(e,t){let n=ah(t);return Number.isFinite(e)?Math.min(n,Math.max(0,Math.round(e))):e>0?n:0}function sh(e){return Math.max(0,Math.min(16,Math.floor(e/2)))}function ch(e,t){let n=ah(t);if(n===0||e<8)return;let r=Math.max(8,rh(e,t.visible,t.content)),i=oh(t.position,t);return{offset:rh(e-r,i,n),length:r}}function lh(e,t,n,r){let i=t-n;return i<=0?0:rh(Math.min(i,Math.max(0,e)),ah(r),i)}function uh({visible:e}){return Math.max(1,Math.floor(e/4))}function dh(e){return 4*uh(e)}var fh=1,ph=2;function mh(e,t,n){return t===fh?e*16:t===ph?e*Math.max(16,n-16):e}function hh(e,{position:t,maxPosition:n}){return e>0?Math.ceil(t)<n:e<0&&Math.floor(t)>0}function gh(e,t){let n=[e,t];if(n.some(({moved:e})=>e!==0)){let n=({asked:e,moved:t})=>Math.abs(e-t)<1?e-t:0;return{prevents:!0,remainder:{x:n(e),y:n(t)}}}return n.every(({asked:e})=>Math.abs(e)<1)&&n.some(e=>hh(e.asked||e.delta,e))?{prevents:!0,remainder:{x:e.asked,y:t.asked}}:{prevents:!1,remainder:{x:0,y:0}}}function _h(e,t,n){let[r,i]=t?[`ArrowUp`,`ArrowDown`]:[`ArrowLeft`,`ArrowRight`],a={[r]:-uh(n),[i]:uh(n),PageUp:-dh(n),PageDown:dh(n),Home:-1/0,End:1/0};return e in a?oh(n.position+a[e],n):void 0}function vh(e,t){return e<t.offset?-1:+(e>=t.offset+t.length)}function yh(e,t,n,r){let i=n>e,a=r>t-(i?16:0);return i=n>e-(a?16:0),a=r>t-(i?16:0),{horizontal:i,vertical:a}}var bh=o`
  -webkit-font-smoothing: auto;
  -moz-osx-font-smoothing: auto;
  text-rendering: auto;
  font-kerning: auto;
  font-feature-settings: normal;
  font-variant: normal;
  font-variation-settings: normal;
  font-optical-sizing: auto;
  font-stretch: normal;
  font-synthesis: initial;
  letter-spacing: normal;
  word-spacing: normal;
  text-transform: none;
  text-indent: 0;
  text-align: start;
  tab-size: 8;
  word-break: normal;
  hyphens: manual;
  direction: ltr;
`,q=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.inCanvas=!1,this.startSize=Sr(),this.canvasWidth=this.startSize.width,this.canvasHeight=this.startSize.height,this.pointerDown=!1,this.textBoxHeld=!1,this.textBoxEnded=!1,this.cancelled=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``,this.wheelRemainder={x:0,y:0},this.awaitsLayout=!1,this.scrollBars={horizontal:!1,vertical:!1},this.pointerMoveListener=e=>this.throttledPointerMove(e),this.pointerUpListener=e=>this.onPointerUp(e),this.pointerCancelListener=e=>this.onTextBoxPointerCancel(e)}get isPointerHeld(){return this.pointerDown||this.cancelled||!!this.pictureDrag}get holdsTextBox(){return this.textBoxHeld}get endedTextBoxDrag(){return this.textBoxEnded}get scrollPosition(){let{magnifierSize:e}=this.drawingContext,t=this.shadowRoot?.querySelector(`.scroll-container`);return{x:Math.floor((t?.scrollLeft??0)/e),y:Math.floor((t?.scrollTop??0)/e)}}get scrollOffset(){let e=this.shadowRoot?.querySelector(`.scroll-container`);return{x:e?.scrollLeft??0,y:e?.scrollTop??0}}get viewSize(){let e=this.scrollContainer;return{width:e?.clientWidth??0,height:e?.clientHeight??0}}static get styles(){return o`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      /* The canvases draw the user's text, see userTextStyles. */
      canvas {
        ${bh}
      }

      /*
       * The scroll bars lie inside the inner edge of the frame, the vertical
       * one to the right of the picture and the horizontal one below it. A
       * bar that is not needed takes no room. Measured in Windows 95 Paint:
       * where both bars meet, a square of the button face fills the corner;
       * at True Color the frame's inner edge is black above and left and the
       * light edge colour below and right.
       */
      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face-light);
        border-right-color: var(--button-face-light);

        overflow: hidden;

        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-rows: minmax(0, 1fr) auto;
      }

      /*
       * The area still scrolls by itself, with the wheel, the keyboard or
       * when an element is scrolled into view, but it shows the scroll bars
       * of the application instead of those of the browser.
       */
      div.scroll-container {
        overflow: auto;
        touch-action: none;
        scrollbar-width: none;
        /* What lies in the area can be as large as the area shows. */
        container-type: size;
      }

      div.scroll-container::-webkit-scrollbar {
        display: none;
      }

      paint-scroll-bar[orientation='horizontal'] {
        grid-row: 2;
        grid-column: 1;
      }

      paint-scroll-bar[orientation='vertical'] {
        grid-row: 1;
        grid-column: 2;
      }

      div.scroll-bar-corner {
        grid-row: 2;
        grid-column: 2;
        background-color: var(--button-face);
      }

      div.document {
        vertical-align: top;
        display: inline-grid;
        grid-template-columns: 3px auto 3px;
        grid-template-rows: 3px auto 3px;
      }

      paint-handle {
        place-self: center;
      }

      /* The handles in the middle of a side are given their place. */
      paint-handle.row-middle {
        align-self: start;
      }

      paint-handle.column-middle {
        justify-self: start;
      }

      /*
       * The handles that give the picture another size show what they do,
       * unless the pointer is the one of the frame of a selected box that
       * lies above them, or the one of a drag.
       */
      div.document:not(.fixed-cursor) paint-handle[data-handle] {
        cursor: var(--handle-cursor);
      }

      canvas,
      paint-text-area,
      paint-grid {
        grid-row: 2;
        grid-column: 2;
      }

      canvas {
        image-rendering: pixelated;
        transform-origin: top left;
      }

      canvas.preview {
        pointer-events: none;
      }

      /*
       * The box under the pointer must not take part in the layout: a box
       * that is larger than the picture would make the picture's cell of the
       * grid larger. So an element without a size marks the upper left corner
       * of the picture, and the box lies in an area of the picture's size
       * that is positioned from there and cuts off what is outside of it.
       * The frame of a selected box is positioned the same way. It reaches
       * beyond the picture if the box lies at its edge.
       */
      div.tool-cursor-anchor,
      div.selection-frame,
      div.picture-outline {
        grid-row: 2;
        grid-column: 2;
        place-self: start;
        position: relative;
        width: 0;
        height: 0;
        pointer-events: none;
      }

      div.selection-frame div {
        position: absolute;
      }

      /*
       * A box that is dragged out of the picture takes its frame along.
       * Measured in Windows 95 Paint: the frame shows wherever the box lies,
       * also next to the picture and for a box that has left the picture
       * altogether. The pixels of the box only show in the picture.
       *
       * The frame is cut off where the area ends that can be scrolled to:
       * the strip around the picture, or what the window shows if that is
       * more. So the frame never makes that area larger. The outline of the
       * picture as it will be, which shows while a handle of the picture is
       * dragged, lies in such an area as well.
       */
      div.selection-frame div.area,
      div.picture-outline div.area {
        position: absolute;
        top: -3px;
        left: -3px;
        overflow: hidden;
      }

      /*
       * The line of the frame: of a box filled with squares of four by four
       * pixels, dark and light in turns, only the outermost pixels show.
       */
      div.selection-frame div.line {
        background-image: conic-gradient(
          rgb(0 0 128) 25%,
          white 0 50%,
          rgb(0 0 128) 0 75%,
          white 0
        );
        background-size: 8px 8px;
      }

      /*
       * The outline of a box that is being stretched inverts every second
       * pixel of what lies under it: white takes a color away from white,
       * and nothing is painted in between.
       */
      div.outline,
      div.outline-stroke {
        position: absolute;
        background-image: conic-gradient(
          white 25%,
          transparent 0 50%,
          white 0 75%,
          transparent 0
        );
        background-size: 2px 2px;
        mix-blend-mode: difference;
      }

      div.selection-frame div.line,
      div.outline {
        clip-path: polygon(
          evenodd,
          0 0,
          100% 0,
          100% 100%,
          0 100%,
          0 0,
          1px 1px,
          1px calc(100% - 1px),
          calc(100% - 1px) calc(100% - 1px),
          calc(100% - 1px) 1px,
          1px 1px
        );
      }

      div.selection-frame div.handle {
        width: 3px;
        height: 3px;
        background-color: rgb(0 0 128);
      }

      div.tool-cursor-area {
        position: absolute;
        top: 0;
        left: 0;
        overflow: hidden;
      }

      div.tool-cursor {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 1px solid black;
      }

      /*
       * Measured in Windows 95 Paint: the frame of the Magnifier is a line
       * of one pixel that inverts what lies under it.
       */
      div.magnifier-frame {
        position: absolute;
        box-sizing: border-box;
        border: 1px solid white;
        mix-blend-mode: difference;
      }

      @media print {
        :host,
        * {
          border: 0 !important;
        }

        div.tool-cursor-anchor,
        div.selection-frame,
        div.picture-outline,
        paint-scroll-bar,
        div.scroll-bar-corner {
          display: none;
        }

        canvas.main {
          position: fixed;
          top: 0;
          left: 0;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
        }
      }
    `}willUpdate(){let e=this.drawingContext.tool.instance,t=bf(this.drawingContext),n=e===this.tool&&t!==this.toolSize;this.toolSize=t,n&&this.lastPointerPosition&&!this.cancelled&&!this.pictureDrag&&this.onPointerMove({...this.lastPointerPosition,shiftKey:this.drawingContext.shiftKey});let{magnifierSize:r,selection:i}=this.drawingContext,a=this.magnifierSize!==void 0&&r!==this.magnifierSize;a&&(this.keepScrollPosition(this.magnifierSize??1),this.awaitsLayout=!0,this.magnifierFrame=void 0),this.magnifierSize=r,a&&i&&this.finishTool(),e!==this.tool&&(this.pointerDown&&this.cancel(),this.toolCursor=void 0,this.magnifierFrame=void 0,this.finishTool(),O(this.drawingContext.previewContext),this.tool=e)}keepScrollPosition(e){let t=this.scrollContainer;!this.pendingScroll&&t&&(this.pendingScroll={x:Math.floor(t.scrollLeft/e),y:Math.floor(t.scrollTop/e)})}scrollToPendingPosition(e){let t=this.scrollContainer;if(this.pendingScroll&&t){let{magnifierSize:e}=this.drawingContext;t.scrollLeft=this.pendingScroll.x*e,t.scrollTop=this.pendingScroll.y*e,this.syncScrollBars()}e&&(this.pendingScroll=void 0)}forgetTool(){this.tool=void 0}finishTool(){this.tool?.onFinish?.(this.drawingContext)&&this.drawingContext.history?.commit()}getScreenSize(){let{canvas:e,magnifierSize:t}=this.drawingContext;return{width:`${(e?.width??this.canvasWidth)*t}px`,height:`${(e?.height??this.canvasHeight)*t}px`}}render(){let{magnifierSize:e}=this.drawingContext,t=w({transform:`scale(${e})`}),{width:n,height:r}=this.getScreenSize(),i=w({width:n,height:r,"--grid-size":`${e}px`}),a=w({"grid-template-columns":`3px ${n} 3px`,"grid-template-rows":`3px ${r} 3px`});return m`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.onScroll}"
          @pointerdown="${this.onMarginPointerDown}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${a}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${w(this.getMiddleHandleStyle(`column`))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${w(this.getMiddleHandleStyle(`row`))}"
            ></paint-handle>
            <!-- contains the actual drawing -->
            <canvas
              class="main"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
              style="${t}"
              @pointerdown="${this.onPointerDown}"
              @contextmenu="${e=>e.preventDefault()}"
              @pointerenter="${this.onPointerEnter}"
              @pointerleave="${this.onPointerLeave}"
            ></canvas>
            <!-- for operations with previews (line, rectangle, brush, …) -->
            <canvas
              class="preview"
              style="${t}"
              width="${this.canvasWidth}"
              height="${this.canvasHeight}"
            ></canvas>
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?m`<paint-grid style="${i}"></paint-grid>`:``}
            ${this.renderSelectionFrame()} ${this.renderToolCursor()}
            ${this.renderMagnifierFrame()}
            ${this.renderPictureOutline()}
            <paint-text-area
              .drawingContext="${this.drawingContext}"
            ></paint-text-area>
            ${this.renderPictureHandle(`right`)}
            <paint-handle disabled></paint-handle>
            ${this.renderPictureHandle(`bottom`)}
            ${this.renderPictureHandle(`corner`)}
          </div>
        </div>
        ${this.renderScrollBars()}
      </div>
    `}renderScrollBars(){let{horizontal:e,vertical:t}=this.scrollBars;return m`
      ${e?m`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${t?m`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${e&&t?m`<div class="scroll-bar-corner"></div>`:``}
    `}onHorizontalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollLeft=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onVerticalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollTop=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onScrollBarWheel(e){let t=this.scrollContainer;if(!t||e.ctrlKey)return;let{deltaX:n,deltaY:r,deltaMode:i}=e,{clientHeight:a,clientWidth:o,scrollHeight:s,scrollWidth:c}=t,l={x:t.scrollLeft,y:t.scrollTop},u={x:mh(n,i,o),y:mh(r,i,a)},d={x:this.wheelRemainder.x+u.x,y:this.wheelRemainder.y+u.y};t.scrollBy({left:d.x,top:d.y});let{prevents:f,remainder:p}=gh({asked:d.x,delta:u.x,moved:t.scrollLeft-l.x,position:l.x,maxPosition:c-o},{asked:d.y,delta:u.y,moved:t.scrollTop-l.y,position:l.y,maxPosition:s-a});this.wheelRemainder=p,f&&e.preventDefault()}layoutScrollBars(){if(!this.frame||!this.documentArea)return;let{horizontal:e,vertical:t}=yh(this.frame.clientWidth,this.frame.clientHeight,this.documentArea.offsetWidth,this.documentArea.offsetHeight);this.awaitsLayout=!1,e!==this.scrollBars.horizontal||t!==this.scrollBars.vertical?this.scrollBars={horizontal:e,vertical:t}:this.scrollToPendingPosition(!0),this.syncScrollBars()}onScroll(){ns(this.drawingContext)&&this.requestUpdate(),this.syncScrollBars()}syncScrollBars(){let e=this.scrollContainer;if(!e)return;let{magnifierSize:t}=this.drawingContext;xh(this.horizontalScrollBar,ih(e.scrollLeft,e.clientWidth,e.scrollWidth,t)),xh(this.verticalScrollBar,ih(e.scrollTop,e.clientHeight,e.scrollHeight,t))}renderSelectionFrame(){let{canvas:e,selection:t,magnifierSize:n,text:r}=this.drawingContext,i=t??Ns(r);if(!e||!i||t?.moving)return m``;let{left:a,top:o,right:s,bottom:c,patternOffset:l,handles:u}=cn(i,n);return m`
      <div class="selection-frame">
        <div class="area" style="${w(this.getFrameAreaSize())}">
          <div class="line" style="${w({left:`${a+3}px`,top:`${o+3}px`,width:`${s-a+1}px`,height:`${c-o+1}px`,"background-position":`${-l.x}px ${-l.y}px`})}"></div>
          ${u.map(({x:e,y:t})=>m`<div
                class="handle"
                style="${w({left:`${e-1+3}px`,top:`${t-1+3}px`})}"
              ></div>`)}
          ${this.renderSelectionOutline(3)}
        </div>
      </div>
    `}renderSelectionOutline(e){let{magnifierSize:t,selection:n}=this.drawingContext;return m`${ts(n).flatMap(n=>es(n,t).map(t=>m`<div
            class="outline-stroke"
            style="${w(Sh(t,e))}"
          ></div>`))}`}renderPictureOutline(){let e=this.pictureDrag?.size;return e?m`<div class="picture-outline">
      <div class="area" style="${w(this.getFrameAreaSize())}">
        ${this.renderOutline({x:0,y:0,...e},3)}
      </div>
    </div>`:m``}getFrameAreaSize(){let{canvas:e,magnifierSize:t}=this.drawingContext,n=(e?.width??this.canvasWidth)*t,r=(e?.height??this.canvasHeight)*t;return{width:`max(${n+6}px, 100cqw)`,height:`max(${r+6}px, 100cqh)`}}renderOutline(e,t){let{magnifierSize:n}=this.drawingContext,{x:r,y:i,width:a,height:o}=e;return a*n===1||o*n===1?m``:m`<div class="outline" style="${w(Sh({x:r*n,y:i*n,width:a*n,height:o*n},t))}"></div>`}renderPictureHandle(e){let t=e===`corner`?void 0:{right:`row`,bottom:`column`}[e],n=w({"--handle-cursor":Jm[e],...t?this.getMiddleHandleStyle(t):{}});return m`<paint-handle
      data-handle="${e}"
      class="${t?`${t}-middle`:``}"
      style="${n}"
    ></paint-handle>`}getMiddleHandleStyle(e){let{canvas:t,magnifierSize:n}=this.drawingContext,r=(t?.width??this.canvasWidth)*n,i=(t?.height??this.canvasHeight)*n;return e===`row`?{"margin-top":`${Xm(i)}px`}:{"margin-left":`${Xm(r)}px`}}renderToolCursor(){if(!this.toolCursor)return m``;let{x:e,y:t,size:n,color:r}=this.toolCursor,{magnifierSize:i}=this.drawingContext,a=n*i,o=a<=2,s=w({transform:`translate(${e*i}px, ${t*i}px)`,width:`${a}px`,height:`${a}px`,"border-width":o?`0`:`1px`,"background-color":o?`black`:r});return m`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${w(this.getScreenSize())}">
          <div class="tool-cursor" style="${s}"></div>
        </div>
      </div>
    `}renderMagnifierFrame(){if(!this.magnifierFrame)return m``;let{x:e,y:t,width:n,height:r}=this.magnifierFrame,{magnifierSize:i}=this.drawingContext,a=w({left:`${e*i}px`,top:`${t*i}px`,width:`${n*i}px`,height:`${r*i}px`});return m`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${w(this.getScreenSize())}">
          <div class="magnifier-frame" style="${a}"></div>
        </div>
      </div>
    `}updated(e){e.has(`drawingContext`)&&Wo(this.drawingContext),this.updateCursor(),e.has(`scrollBars`)&&this.syncScrollBars(),this.scrollToPendingPosition(e.has(`scrollBars`)||!this.awaitsLayout),this.awaitsLayout&&this.updateComplete.then(()=>this.layoutScrollBars())}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`pointermove`,this.pointerMoveListener),t(`pointerup`,this.pointerUpListener),t(`pointercancel`,this.pointerCancelListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0)}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1)}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);this.addEventListener(`tool-cursor`,e=>{this.toolCursor=e.detail??void 0}),this.addEventListener(`magnifier-frame`,e=>{let t=e.detail;this.magnifierFrame=this.inCanvas&&t||void 0}),this.addEventListener(`scroll-picture`,e=>{this.pendingScroll=e.detail,this.requestUpdate()}),this.addEventListener(`selection-move`,()=>{this.drawingContext.selection?.outline?this.requestUpdate():Wo(this.drawingContext)}),this.addEventListener(`selection-menu`,e=>this.openSelectionMenu(e.detail));let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1;for(let e of[n,r])wo(e,()=>this.drawingContext.blackAndWhite);this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,wp(this.drawingContext),this.drawingContext.document.dirty=!1,D(this),this.togglePageListeners(!0),G(`*`,e=>{e.key===`Escape`&&C(this)&&this.onEscape(e)});let i=new ResizeObserver(()=>this.layoutScrollBars());this.frame&&this.documentArea&&(i.observe(this.frame),i.observe(this.documentArea)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){if(this.pictureDrag&&e.pointerId!==this.pictureDrag.pointerId)return;if(this.textBoxHeld&&!(e.buttons&1)){this.setLastPointerPosition(e),this.endTextBoxDrag(e.buttons!==0);return}if((this.pointerDown||this.pictureDrag)&&this.isOtherButtonPressed(e)&&(Zl(),!this.tool?.keepsDragOnOtherButton?.())){this.cancel(`other-button`);return}if(this.pictureDrag){this.movePictureHandle(e);return}if(this.cancelled){if(e.buttons!==0){this.setLastPointerPosition(e);return}this.endCancel()}let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pictureDrag){e.preventDefault();return}e.button===2&&Zl();let t=this.isOnTextBoxFrame(e);if(t&&e.button!==0)e.preventDefault();else if(this.textBoxHeld=t,this.textBoxPointer=t?e.pointerId:void 0,this.drawingContext.text.active&&!t)this.endCancel(),this.setLastPointerPosition(e),this.endText(),e.preventDefault();else{if(this.pointerDown=!0,this.endCancel(),this.setLastPointerPosition(e),this.previewColor=e.button===2?`secondary`:`primary`,t||this.endText(),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}e.preventDefault()}}endText(){this.drawingContext.text.active=!1,ys(this.drawingContext),this.textArea?.commitTextBox(),D(this)}onPointerMove(e){this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e);this.inCanvas&&this.dispatchCoordinates(t,n,this.getScreenPosition(e)),this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.updateCursor()}onPointerUp(e){if(this.pictureDrag){e.pointerId===this.pictureDrag.pointerId&&this.releasePictureHandle(e);return}if(e.pointerId===this.textBoxPointer&&(this.textBoxPointer=void 0),!this.pointerDown){this.cancelled&&(this.setLastPointerPosition(e),this.endCancel());return}this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e),r=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n),this.getScreenPosition(e));this.dispatchCoordinates(t,n,this.getScreenPosition(e)),this.textBoxHeld=!1,this.updateCursor(),r?this.drawingContext.history?.commit():r!==!1&&this.drawingContext.history?.commitIfChanged(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n))}cancel(e=`escape`){if(this.pictureDrag){this.cancelPictureDrag();return}let{selection:t,text:n}=this.drawingContext,r=this.pointerDown,i=r&&!this.showsPosition();if(this.pointerDown=!1,!r&&n.active?this.textArea?.discardTextBox():!r&&t?this.finishTool():r?qm(this.tool,this.drawingContext,e):this.tool?.onCancel?.(this.drawingContext),r&&(this.cancelled=!0,this.toolCursor=void 0,this.updateCursor()),this.textBoxHeld?(this.textBoxHeld=!1,this.updateCursor()):this.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0})),this.lastPointerPosition&&!i){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition);this.dispatchCoordinates(e,t,this.getScreenPosition(this.lastPointerPosition))}}showsPosition(){let e=this.lastPointerPosition;if(!e)return!1;let{x:t,y:n}=this.getCoordinates(e);return!this.tool?.hidesPosition?.(t,n,this.drawingContext,this.getScreenPosition(e))}pressPictureHandle(e,t){this.endCancel(),this.pictureDrag={handle:e,pointerId:t.pointerId,press:{x:t.clientX,y:t.clientY},pressedInPicture:this.getScreenPosition(t)},this.previewColor=`primary`,this.setLastPointerPosition(t);try{t.target.setPointerCapture(t.pointerId)}catch{}this.updateCursor(),t.preventDefault()}movePictureHandle(e){this.setLastPointerPosition(e);let t=this.pictureDrag,n={x:e.clientX,y:e.clientY};t&&(t.size||Zm(t.press,n))&&this.showPictureSize(Qm(t.pressedInPicture,t.press,n))}releasePictureHandle(e){this.movePictureHandle(e);let t=this.pictureDrag?.size;this.pictureDrag=void 0,A(this);let{canvas:n,history:r}=this.drawingContext;t&&(t.width!==n?.width||t.height!==n.height)&&(Tp(this.drawingContext,t.width,t.height),r?.commit(),Cr(t)),this.requestUpdate(),this.updateCursor()}cancelPictureDrag(){this.cancelled=!0,this.discardPictureDrag()}discardPictureDrag(){this.pictureDrag=void 0,A(this),this.requestUpdate(),this.updateCursor()}onLostPointerCapture(e){e.pointerId===this.pictureDrag?.pointerId&&this.discardPictureDrag()}showPictureSize(e){let t=this.pictureDrag,{canvas:n,magnifierSize:r}=this.drawingContext;t&&n&&(t.size||(this.endText(),K(this.drawingContext),O(this.drawingContext.previewContext)),t.size=$m(t.handle,{width:n.width,height:n.height},e,r),this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Ri(t.size.width,t.size.height,this),this.requestUpdate())}endCancel(){this.textBoxEnded=!1,this.cancelled&&(this.cancelled=!1,this.updateCursor())}onEscape(e){if(!e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName.toLowerCase().startsWith(`paint-dialog`))&&!T(this)&&!this.cancelled){if(this.pointerDown&&this.tool?.keepsDragOnEscape?.(e.shiftKey))return;this.cancel()}}isOtherButtonPressed({buttons:e}){return!!(e&(this.previewColor===`primary`?2:1))}setLastPointerPosition({clientX:e,clientY:t,shiftKey:n=!1,ctrlKey:r=!1,metaKey:i=!1}){r||=i,this.lastPointerPosition={clientX:e,clientY:t,shiftKey:n,ctrlKey:r},this.drawingContext.shiftKey=n,this.drawingContext.ctrlKey=r}dispatchCoordinates(e,t,n){if(this.textBoxHeld||this.isOverTextBox(e,t))return;let{canvas:r}=this.drawingContext,i=this.inCanvas&&!this.tool?.hidesPosition?.(e,t,this.drawingContext,n)&&r?{x:Math.max(0,Math.min(r.width,e)),y:Math.max(0,Math.min(r.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:i,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0,this.updateCursor()}updateCursor(){let{canvas:e,tool:t}=this.drawingContext;if(!e)return;let n=t.cursor??`default`,r;if(this.pictureDrag)r=Jm[this.pictureDrag.handle],n=r;else if(this.cancelled)n=`default`;else if(this.lastPointerPosition&&this.tool?.getCursor){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition),i=this.getScreenPosition(this.lastPointerPosition);r=this.tool.getCursor(e,t,this.drawingContext,i),n=r??n}e.style.cursor=n,this.textBoxHeld&&r?this.textArea?.style.setProperty(`--held-cursor`,r):this.textArea?.style.removeProperty(`--held-cursor`),this.scrollContainer&&(this.scrollContainer.style.cursor=r??``),e.parentElement&&e.parentElement.classList.toggle(`fixed-cursor`,!!r||this.cancelled)}onMarginPointerDown(e){let t=this.getPictureHandle(e);this.isOnFrameInMargin(e)?this.onPointerDown(e):t&&e.button===0&&!this.pointerDown&&!this.pictureDrag&&this.pressPictureHandle(t,e)}onMarginContextMenu(e){(this.isOnFrameInMargin(e)||this.getPictureHandle(e))&&e.preventDefault()}getPictureHandle({target:e}){return e instanceof HTMLElement?Ym(e.dataset.handle):void 0}isOnFrameInMargin(e){let{canvas:t,magnifierSize:n,selection:r}=this.drawingContext;return!t||e.target===t?!1:r?!!un(cn(r,n),this.getScreenPosition(e)):this.isOnTextBoxFrame(e)}openSelectionMenu({point:e,onPress:t}){let{canvas:n,magnifierSize:r}=this.drawingContext;if(!n)return;t&&(this.pointerDown=!1);let{left:i,top:a}=n.getBoundingClientRect();this.dispatchEvent(new CustomEvent(`open-context-menu`,{detail:{x:i+e.x*r,y:a+e.y*r},bubbles:!0,composed:!0}))}onPointerLeave(e){this.inCanvas=!1,this.toolCursor=void 0,this.magnifierFrame=void 0,e&&this.isOverTextBox(...this.getTextBoxPixel(e))||this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}releaseTextBox(){this.textBoxHeld&&(this.endTextBoxDrag(!0),this.textBoxEnded=!0)}onTextBoxPointerCancel({pointerId:e}){e===this.textBoxPointer&&(this.textBoxPointer=void 0,this.endTextBoxDrag(!1),this.endCancel())}endTextBoxDrag(e){let t=this.lastPointerPosition;if(!this.textBoxHeld||!t)return;let{x:n,y:r}=this.getCoordinates(t);this.tool?.onPointerUp?.(...this.getToolEventArgs(n,r),this.getScreenPosition(t)),this.pointerDown=!1,this.textBoxHeld=!1,this.cancelled=e,this.updateCursor()}isOnTextBoxFrame(e){let{magnifierSize:t,text:n}=this.drawingContext,r=Ns(n);return!!r&&!!Rs(r,t,this.getScreenPosition(e))}isOverTextBox(e,t){let{magnifierSize:n,text:r}=this.drawingContext,i=Ns(r);if(!i)return!1;let a=e>=i.x&&e<i.x+i.width&&t>=i.y&&t<i.y+i.height,o={x:e*n,y:t*n};return a||!!Rs(i,n,o)}getTextBoxPixel(e){let{x:t,y:n}=this.getCoordinates(e);return[t,n]}getScreenPosition({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:e-n,y:t-r}}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};N([v()],q.prototype,`drawingContext`,void 0),N([v({attribute:!1})],q.prototype,`inCanvas`,void 0),N([v({attribute:!1})],q.prototype,`tool`,void 0),N([v({attribute:!1})],q.prototype,`canvasWidth`,void 0),N([v({attribute:!1})],q.prototype,`canvasHeight`,void 0),N([b(`paint-text-area`)],q.prototype,`textArea`,void 0),N([y()],q.prototype,`toolCursor`,void 0),N([y()],q.prototype,`magnifierFrame`,void 0),N([y()],q.prototype,`scrollBars`,void 0),N([b(`div.frame`)],q.prototype,`frame`,void 0),N([b(`div.scroll-container`)],q.prototype,`scrollContainer`,void 0),N([b(`div.document`)],q.prototype,`documentArea`,void 0),N([b(`paint-scroll-bar[orientation="horizontal"]`)],q.prototype,`horizontalScrollBar`,void 0),N([b(`paint-scroll-bar[orientation="vertical"]`)],q.prototype,`verticalScrollBar`,void 0),q=N([_(`paint-canvas`)],q);function xh(e,{position:t,visible:n,content:r}){e&&(e.position=t,e.visible=n,e.content=r)}function Sh({x:e,y:t,width:n,height:r},i){return{left:`${e+i}px`,top:`${t+i}px`,width:`${n}px`,height:`${r}px`,"background-position":`${-(Math.abs(e)%2)}px ${-(Math.abs(t)%2)}px`}}var Ch=class extends g{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      :host {
        display: grid;
        box-sizing: border-box;
        width: 256px;
        height: 33px;
        grid-template-columns: 15px repeat(15, 16px);
        grid-template-rows: 16px 16px;
      }

      paint-color-switcher {
        grid-column: 1 / span 2;
        grid-row: 1 / span 2;
      }
    `}render(){return m`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        ?blackAndWhite="${this.drawingContext.blackAndWhite}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>m` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,Ho(this.drawingContext,e),D(this)}}};N([v()],Ch.prototype,`drawingContext`,void 0),Ch=N([_(`paint-color-box`)],Ch);function wh(e,t,n){let r=Di(e);if(!r)return;let{path:i,size:a}=Pi(yi(r),t,n);return m`<svg
    width="${a}"
    height="${a}"
    viewBox="0 0 ${a} ${a}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${a}" height="${a}" fill="#fff" />
    <path d="${i}" fill="#000" />
  </svg>`}var Th=13,Eh=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.index=0,this.onEditColor=()=>{let e=this.drawingContext.selectedPaletteIndex;this.index===e&&this.openColorPicker()}}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,()=>{this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{this.openColorPicker()}),this.drawingContext.element?.addEventListener(`edit-color`,this.onEditColor)}disconnectedCallback(){super.disconnectedCallback(),this.drawingContext.element?.removeEventListener(`edit-color`,this.onEditColor)}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
      :host {
        position: relative;
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        position: relative;
        overflow: hidden;
      }

      input {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        pointer-events: none;
      }
    `}openColorPicker(){try{this.colorInput.showPicker()}catch{this.colorInput.focus(),this.colorInput.click()}}onChange(e){let t=e.target;this.drawingContext.palette[this.index]=t.value,this.drawingContext.colors.primary=t.value,D(this)}dispatchColorEvent(e){this.drawingContext.selectedPaletteIndex=this.index,e===`secondary`?Ho(this.drawingContext,this.color):this.drawingContext.colors.primary=this.color,D(this)}render(){let e=this.drawingContext.blackAndWhite?wh(this.color,Th,1):void 0;return m`<div
        class="frame"
        style="${w({"background-color":this.color})}"
      >
        ${e}
      </div>
      <input type="color" .value="${this.color}" @change="${this.onChange}" />`}};N([v()],Eh.prototype,`drawingContext`,void 0),N([v({type:Number})],Eh.prototype,`index`,void 0),N([b(`input`)],Eh.prototype,`colorInput`,void 0),Eh=N([_(`paint-color-picker`)],Eh);var Dh=11,Oh=class extends g{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``,this.blackAndWhite=!1}static get styles(){return o`
      :host {
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
        background: var(--selected-background);
        image-rendering: pixelated;
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        padding: 3px 2px;
        position: relative;
      }

      div.color {
        box-sizing: border-box;
        width: 15px;
        height: 15px;
        border: 1px solid var(--button-dark);
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);
        position: absolute;
        z-index: 2;
      }

      div.color.secondary {
        z-index: 1;
        left: 9px;
        top: 10px;
      }

      div.color > div {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        height: 100%;
        position: relative;
        overflow: hidden;
      }
    `}render(){return m`
      <div class="frame">
        <div class="color primary">
          <div
            style="${w({"background-color":this.primaryColor})}"
          >
            ${this.renderPattern(this.primaryColor)}
          </div>
        </div>
        <div class="color secondary">
          <div
            style="${w({"background-color":this.secondaryColor})}"
          >
            ${this.renderPattern(this.secondaryColor)}
          </div>
        </div>
      </div>
    `}renderPattern(e){return this.blackAndWhite?wh(e,Dh,0):void 0}};N([v()],Oh.prototype,`primaryColor`,void 0),N([v()],Oh.prototype,`secondaryColor`,void 0),N([v({type:Boolean})],Oh.prototype,`blackAndWhite`,void 0),Oh=N([_(`paint-color-switcher`)],Oh);function kh(e,t,n){let r={ArrowDown:t+1,ArrowUp:t-1,PageDown:Math.max(t,0)+4,PageUp:t-4,Home:0,End:n-1};if(e in r&&n!==0)return Math.min(Math.max(r[e],0),n-1)}function Ah(e,t,n){let r=n.toLocaleLowerCase();for(let n=1;n<=e.length;n++){let i=(t+n)%e.length;if(e[i].toLocaleLowerCase().startsWith(r))return i}}function jh(e,t,n){let r=Math.max(0,n-5);return e<t?e:e>=t+5?Math.min(e-5+1,r):Math.min(t,r)}var J=class extends g{constructor(...e){super(...e),this.entries=[],this.value=``,this.editable=!1,this.symbol=!1,this.rowHeight=13,this.open=!1,this.highlighted=-1,this.first=0,this.keyed=!1,this.documentPointerDown=e=>{e.composedPath().includes(this)||this.closeList()}}static get styles(){return o`
      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: the inner line below and right is
       * the light edge colour.
       */
      :host {
        position: relative;
        display: block;
        box-sizing: border-box;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        color: black;
        line-height: 13px;
      }

      .inner {
        height: 100%;
        background-color: white;
        display: flex;
      }

      .field {
        flex: 1;
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        border: 0;
        outline: 0;
        padding: 0;
        font: inherit;
        color: inherit;
        background-color: transparent;
        white-space: nowrap;
        overflow: hidden;
      }

      input.field {
        padding: 1px 0 0 2px;
      }

      input.field::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.field {
        position: relative;
        padding: 1px;
      }

      div.field .text {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        height: 14px;
        border: 1px solid transparent;
        padding-left: 1px;
      }

      /*
       * Measured in Windows 95 Paint: the field with the focus is navy with a
       * dotted frame whose pixels are black and inverted navy in turn,
       * inverted where the column and the row in the window add up to an
       * even number; while its list is open it is plain. At True Color
       * inverted navy is rgb(255 255 127); 256 colours showed yellow. The
       * highlighted entry of the font list has the same frame.
       */
      :host(:not([open])) div.field:focus .text,
      :host(:not([editable])) .entry.highlighted {
        border: 1px solid transparent;
        background:
          linear-gradient(var(--highlight), var(--highlight)) padding-box,
          conic-gradient(
              black 25%,
              rgb(255 255 127) 0 50%,
              black 0 75%,
              rgb(255 255 127) 0
            )
            0 0 / 2px 2px border-box;
        color: var(--highlight-text);
      }

      svg {
        shape-rendering: crispEdges;
      }

      svg.symbol {
        flex: none;
        width: 12px;
        height: 12px;
        margin-right: 6px;
      }

      div.field svg.symbol {
        margin-left: 2px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the outer line above and
       * left is the light edge colour, as on the arrows of the scroll bars.
       */
      .arrow {
        flex: none;
        width: 16px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
        background-color: var(--button-face);
      }

      .arrow svg {
        display: block;
        width: 7px;
        height: 4px;
        margin: 6px 0 0 4px;
      }

      .arrow path {
        fill: var(--button-text);
      }

      .list {
        position: absolute;
        left: 0;
        right: 0;
        top: 100%;
        z-index: 1;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        background-color: white;
        display: flex;
      }

      .entries {
        flex: 1;
        min-width: 0;
      }

      /* Measured in Windows 95 Paint: a symbol lies 4 pixels into its entry. */
      .entry {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        border: 1px solid transparent;
        padding-left: 3px;
        white-space: nowrap;
        overflow: hidden;
      }

      .entry.highlighted {
        border-color: var(--highlight);
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      /* Measured in Windows 95 Paint: a size lies 6 pixels into its entry. */
      :host([editable]) .entry {
        padding-left: 5px;
      }

      paint-scroll-bar {
        flex: none;
        width: 16px;
      }
    `}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}focus(){let{field:e}=this;e?.focus({preventScroll:!0}),e instanceof HTMLInputElement&&e.select()}takeText(){let e=this.field;if(e instanceof HTMLInputElement&&e.value!==this.value)return e.value}reset(){let e=this.field;e instanceof HTMLInputElement&&(e.value=this.value)}willUpdate(e){super.willUpdate(e);let t=e.get(`entries`);if(!t||!this.open)return;let n=e=>e<0?e:this.entries.indexOf(t[e]);this.highlighted=n(this.highlighted);let r=Math.max(0,n(this.first));this.first=jh(Math.max(0,this.highlighted),r,this.entries.length)}updated(e){super.updated(e);let t=this.field;e.has(`value`)&&t instanceof HTMLInputElement&&t.value!==this.value&&(t.value=this.value)}render(){return m`<div class="inner">
        ${this.editable?m`<input
                class="field"
                .value="${this.value}"
                @keydown="${this.onKeyDown}"
                @blur="${this.onInputBlur}"
              />`:m`<div
                class="field"
                tabindex="0"
                @pointerdown="${this.onPress}"
                @keydown="${this.onKeyDown}"
              >
                <div class="text">${this.renderSymbol()}${this.value}</div>
              </div>`}
        <div class="arrow" @pointerdown="${this.onPress}">
          <svg viewBox="0 0 7 4">
            <path d="M0,0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" />
          </svg>
        </div>
      </div>
      ${this.open?this.renderList():``}`}renderSymbol(){return this.symbol?m`<svg class="symbol" viewBox="0 0 12 12">
      <path
        fill="#808080"
        d="M0,0h8v1H0zM0,1h2v1H0zM3,1h2v1H3zM6,1h2v1H6zM0,2h1v2H0zM3,2h2v1H3zM7,2h1v1H7zM3,3h1v4H3zM3,7h2v1H3zM1,8h6v1H1z"
      />
      <path
        fill="#000"
        d="M4,3h8v1H4zM4,4h2v1H4zM7,4h2v1H7zM10,4h2v1H10zM4,5h1v2H4zM7,5h3v2H7zM11,5h1v2H11zM7,7h2v4H7zM5,11h6v1H5z"
      />
    </svg>`:m``}renderList(){let e=this.entries.slice(this.first,this.first+5),t=`${this.rowHeight}px`;return m`<div
      class="list"
      style="${w({height:`${5*this.rowHeight+2}px`})}"
      @pointerdown="${this.keepFocus}"
    >
      <div class="entries">
        ${e.map((e,n)=>m`<div
              class="entry ${this.first+n===this.highlighted?`highlighted`:``}"
              style="${w({height:t})}"
              @pointermove="${()=>this.highlighted=this.first+n}"
              @click="${()=>this.choose(this.first+n)}"
            >
              ${this.renderSymbol()}${e}
            </div>`)}
      </div>
      ${this.entries.length>5?m`<paint-scroll-bar
              .position="${this.first}"
              .visible="${5}"
              .content="${this.entries.length}"
              @scroll-position="${e=>this.first=e.detail}"
            ></paint-scroll-bar>`:``}
    </div>`}keepFocus(e){e.preventDefault(),this.focus()}onPress(e){if(e.button===0){if(this.keepFocus(e),this.open){let e=this.field;e instanceof HTMLInputElement&&!this.keyed&&(e.value=``),this.closeList()}else this.openList()}}openList(){let e=this.entries.indexOf(this.value);this.highlighted=this.editable?-1:e,this.keyed=!1;let t=this.field;t instanceof HTMLInputElement&&t.select(),this.first=jh(Math.max(0,e),Math.max(0,e),this.entries.length),this.open=!0,document.addEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}closeList(){this.open=!1,document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}highlight(e){e===this.highlighted||e<0||(this.highlighted=e,this.keyed=!0,this.first=jh(e,this.first,this.entries.length),this.showEntry(e),this.editable||this.tell(`entry-highlight`,this.entries[e]))}choose(e){this.closeList(),e>=0&&(this.showEntry(e),this.tell(`entry-choose`,this.entries[e]))}showEntry(e){let t=this.field;t instanceof HTMLInputElement&&(t.value=this.entries[e],t.select())}tell(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onKeyDown(e){if(e.altKey||e.ctrlKey||e.metaKey)return;if(!this.open){this.onClosedKey(e);return}let{key:t}=e;if(t===`Escape`||t===`Tab`)this.closeList();else{if(t===`Enter`)this.editable?this.closeList():this.choose(this.highlighted);else{let e=this.getEntryAfter(t);if(e===void 0)return;this.highlight(e)}e.preventDefault(),e.stopPropagation()}}onClosedKey(e){if(this.editable)return;this.highlighted=this.entries.indexOf(this.value);let t=this.getEntryAfter(e.key);t!==void 0&&(this.highlight(t),e.preventDefault())}getEntryAfter(e){let{editable:t,entries:n,field:r,highlighted:i}=this;if(t&&(e===`Home`||e===`End`))return;let a=i<0&&r instanceof HTMLInputElement?n.indexOf(r.value):i,o=e.length===1&&!t;return kh(e,a,n.length)??(o?Ah(n,a,e):void 0)}onInputBlur(){if(this.closeList(),!this.isConnected||!document.hasFocus())return;let e=this.takeText();e!==void 0&&this.tell(`field-commit`,e)}};N([v({attribute:!1})],J.prototype,`entries`,void 0),N([v()],J.prototype,`value`,void 0),N([v({type:Boolean,reflect:!0})],J.prototype,`editable`,void 0),N([v({type:Boolean,reflect:!0})],J.prototype,`symbol`,void 0),N([v({type:Number})],J.prototype,`rowHeight`,void 0),N([v({type:Boolean,reflect:!0})],J.prototype,`open`,void 0),N([y()],J.prototype,`highlighted`,void 0),N([y()],J.prototype,`first`,void 0),N([b(`.field`)],J.prototype,`field`,void 0),J=N([_(`paint-combo-box`)],J);var Mh=class extends g{static get styles(){return o`
      :host {
        position: relative;
        pointer-events: none;
        background-image:
          conic-gradient(
            from 0deg at 1px 1px,
            rgb(192 192 192) 0deg 90deg,
            transparent 90deg 270deg,
            rgb(128 128 128) 270deg 360deg
          ),
          conic-gradient(
            from 0deg at 1px 1px,
            transparent 0deg 180deg,
            rgb(192 192 192) 180deg 270deg,
            rgb(128 128 128) 270deg 360deg
          );
        background-size:
          2px var(--grid-size),
          var(--grid-size) 2px;
      }
    `}render(){return m``}};Mh=N([_(`paint-grid`)],Mh);var Nh=class extends g{static get styles(){return o`
      :host {
        display: inline-block;
        box-sizing: border-box;
        width: 3px;
        height: 3px;
        border-top: 1px solid var(--highlight);
        border-left: 1px solid var(--highlight);
        background-color: var(--highlight);
      }

      :host([disabled]) {
        background-color: var(--highlight-text);
      }
    `}render(){return m``}};Nh=N([_(`paint-handle`)],Nh);var Ph=class extends g{constructor(...e){super(...e),this.corners=`none`}static get styles(){return o`
      :host {
        --paint-inset-dark-length: calc(100% - 1px);
        --paint-inset-light-length: calc(100% - 1px);

        box-sizing: border-box;
        border: 1px solid transparent;
        background:
          linear-gradient(var(--button-dark), var(--button-dark)) left top /
            var(--paint-inset-dark-length) 1px no-repeat border-box,
          linear-gradient(var(--button-dark), var(--button-dark)) left top / 1px
            var(--paint-inset-dark-length) no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / var(--paint-inset-light-length) 1px no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / 1px var(--paint-inset-light-length) no-repeat border-box;

        display: flex;
        align-items: flex-end;
      }

      :host([corners='light']) {
        --paint-inset-light-length: 100%;
      }

      :host([corners='dark']) {
        --paint-inset-dark-length: 100%;
      }
    `}render(){return m`<slot></slot>`}};N([v({reflect:!0})],Ph.prototype,`corners`,void 0),Ph=N([_(`paint-inset-container`)],Ph);function Fh({instance:e,entries:t},n){return!!(t||e&&(!e.canExecute||e.canExecute(n)))}function Ih(e,t,{key:n,ctrlKey:r,metaKey:i},a){switch(n){case`ArrowDown`:return Lh(e,t,1);case`ArrowUp`:return Lh(e,t,-1);case`Enter`:return Rh(e[t],t,a);case`Escape`:case`Alt`:case`F10`:return{type:`close`}}if(n.length!==1||r||i)return{type:`none`};let o=e.some(e=>!(`separator`in e)&&e.mnemonic),s=o?({mnemonic:e})=>e??``:({caption:e})=>e.charAt(0),c=e.flatMap((e,t)=>!(`separator`in e)&&s(e).toLowerCase()===n.toLowerCase()?[t]:[]);return!o&&c.length>1?{type:`close`}:c.length===0?{type:`none`}:Rh(e[c[0]],c[0],a)}function Lh(e,t,n){let r=e.length,i=t<0&&n<0?r:t;for(let t=0;t<r;t++)if(i=(i+n+r)%r,!(`separator`in e[i]))return{type:`highlight`,index:i};return{type:`none`}}function Rh(e,t,n){return e&&!(`separator`in e)&&n(e)?{type:`choose`,index:t}:{type:`close`}}var zh,Y=zh=class extends g{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: var(--z-index-menu);
        display: inline-block;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-face-light);
        border-left: 1px solid var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint, on View > Zoom: the sub menu's frame
       * begins 5 columns left of the menu's last column and 3 rows above its
       * entry, so that its first entry is level with it.
       */
      :host(.submenu) {
        top: -3px;
        left: calc(100% - 3px);
      }

      div.frame {
        border: 1px solid var(--canvas);
        border-top: 1px solid var(--button-light);
        border-left: 1px solid var(--button-light);
        display: grid;
        grid-template-columns: 22px auto auto 19px;
        padding: 1px;
        white-space: nowrap;
      }

      div.frame:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: a separator
       * is 9 pixels high, its dark and its light line in the fourth and the
       * fifth row.
       */
      paint-ruler {
        grid-column: 1 / span 4;
        margin: 3px 0 4px;
      }

      .menu-entry {
        display: contents;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: an entry is
       * 17 pixels high and its capitals end in its twelfth row. The text's
       * line lies 2 pixels below the entry's top; a font whose line is higher
       * than 13 pixels makes the entry higher (the app's own).
       */
      .menu-entry span {
        box-sizing: border-box;
        min-height: 17px;
        padding: 2px 0;
        position: relative;
      }

      .menu-entry span .mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint, in View: the check mark, 7 by 7 pixels,
       * lies in the entry's rows 5 to 11 and the menu's columns 9 to 15; the
       * arrow of an entry with a sub menu, 4 by 7 pixels, in the entry's rows
       * 4 to 10, its last column 9 columns left of the menu's last one.
       */
      .menu-entry .selection svg {
        height: 9px;
        width: 9px;
        margin-left: 5px;
        position: relative;
        top: 1px;
      }

      .menu-entry .opener svg {
        height: 7px;
        width: 4px;
        margin-left: 9px;
        position: relative;
        top: -1px;
      }

      .menu-entry span.shortcut {
        padding-left: 9px;
      }

      .menu-entry span {
        fill: var(--button-text);
      }

      .menu-entry.default span {
        font-weight: bold;
      }

      .menu-entry.highlighted span {
        background-color: var(--highlight);
        color: var(--highlight-text);
        fill: var(--highlight-text);
      }

      .menu-entry.disabled.highlighted span {
        color: var(--highlight-disabled-text);
        fill: var(--highlight-disabled-text);
        text-shadow: none;
      }

      .menu-entry.disabled.highlighted svg .shadow {
        fill: transparent;
      }

      .menu-entry.disabled span {
        color: var(--disabled-text);
        fill: var(--disabled-text);
        text-shadow: 1px 1px 0 var(--disabled-text-backdrop);
      }

      .disabled svg .shadow {
        fill: var(--disabled-text-backdrop);
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.hideShortcuts=!1,this.highlighted=-1,this.controlled=!1,this.level=0,this.openSubmenu=-1,this.subHighlighted=-1,this.addEventListener(`click`,e=>e.stopPropagation()),this.addEventListener(`action-executed`,()=>this.highlighted=-1)}render(){return m` <div
      class="frame"
      role="menu"
      tabindex="-1"
      aria-label="${this.label??h}"
      aria-activedescendant="${this.highlighted<0?h:`entry-${this.highlighted}`}"
    >
      ${this.entries.map((e,t)=>this.getMenuEntry(e,t))}
    </div>`}getMenuEntry(e,t){if(`separator`in e)return m` <paint-ruler role="separator"></paint-ruler>`;let n=!!e.instance?.isChecked;return m`
      <div
        id="entry-${t}"
        class="${this.getEntryClass(e,t)}"
        role="${n?`menuitemcheckbox`:`menuitem`}"
        aria-checked="${n?this.isChecked(e):h}"
        aria-disabled="${this.isDisabled(e)}"
        aria-haspopup="${e.entries?`menu`:h}"
        aria-expanded="${e.entries?t===this.openSubmenu:h}"
        aria-label="${e.entries?e.caption:h}"
        @click="${n=>this.onClick(n,e,t)}"
        @pointerup="${n=>this.onPointerUp(n,e,t)}"
        @pointerenter="${e=>this.highlightUnderPointer(e,t)}"
        @pointermove="${e=>this.highlightUnderPointer(e,t)}"
        @pointerdown="${e=>this.highlightUnderPointer(e,t)}"
        @pointerleave="${e=>this.onPointerLeave(e)}"
      >
        <span class="selection">
          ${this.isChecked(e)?m` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
                <path
                  class="shadow"
                  fill="transparent"
                  d="M4,7v2h1V8h1V7h1V6h1V5h1V2H8L4,7z"
                />
                <path
                  d="M1,3v3h1v1h1v1h1V7h1V6h1V5h1V4h1V1H7v1H6v1H5v1H4v1H3V4H2V3H1z"
                />
              </svg>`:``}
        </span>
        <span>${_l(e.caption,e.mnemonic)}</span>
        ${this.renderShortcut(e)}
        <span class="opener">
          ${e.entries?m` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                ${this.renderSubmenu(e,t)}`:``}
        </span>
      </div>
    `}renderSubmenu(e,t){return t===this.openSubmenu?m`<paint-menu
          class="submenu"
          ?controlled="${this.controlled}"
          level="1"
          .highlighted="${this.subHighlighted}"
          .label="${e.caption}"
          .entries="${e.entries??[]}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu>`:m``}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled(e){return!Fh(e,this.drawingContext)}handleKey(e){let t=Ih(this.entries,this.highlighted,e,e=>Fh(e,this.drawingContext));return t.type===`highlight`?this.highlight(t.index):t.type===`choose`&&this.execute(this.entries[t.index]),t.type===`close`}takeFocus(){this.renderRoot.querySelector(`div.frame`)?.focus({preventScroll:!0})}getEntryClass(e,t){return[`menu-entry`,e.isDefault?`default`:``,this.isDisabled(e)?`disabled`:``,t===this.highlighted?`highlighted`:``].join(` `)}highlight(e){this.highlighted=e;let t=this.entries[e];this.setHelpText(t&&`helpText`in t?t.helpText:void 0)}highlightUnderPointer(e,t){this.isFromSubmenu(e)||(this.controlled?this.tell(`highlight`,t,e):this.highlighted!==t&&this.highlight(t))}onPointerLeave(e){this.controlled?this.tell(`leave`,-1,e):this.highlight(-1)}onPointerUp(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`release`,n,e):e.button===2&&this.execute(t))}onClick(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`click`,n,e):this.execute(t))}isFromSubmenu(e){let t=e.composedPath();if(t.slice(0,t.indexOf(this)).some(e=>e instanceof zh))return!0;let n=this.renderRoot.querySelector(`paint-menu`)?.getBoundingClientRect();return!!n&&e.clientX>=n.left&&e.clientX<n.right&&e.clientY>=n.top&&e.clientY<n.bottom}tell(e,t,n){let r=`pointerType`in n?n.pointerType:`mouse`;this.dispatchEvent(new CustomEvent(`menu-pointer`,{detail:{type:e,level:+!!this.level,index:t,button:n.button,pointerType:String(r),clientX:n.clientX,clientY:n.clientY},bubbles:!0,composed:!0}))}renderShortcut({shortcut:e}){return this.hideShortcuts||!e?m`<span></span>`:m`<span class="shortcut">${e}</span>`}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};N([v()],Y.prototype,`entries`,void 0),N([v()],Y.prototype,`drawingContext`,void 0),N([v({type:Boolean})],Y.prototype,`hideShortcuts`,void 0),N([v()],Y.prototype,`label`,void 0),N([y()],Y.prototype,`highlighted`,void 0),N([v({type:Boolean})],Y.prototype,`controlled`,void 0),N([v({type:Number})],Y.prototype,`level`,void 0),N([v({type:Number})],Y.prototype,`openSubmenu`,void 0),N([v({type:Number})],Y.prototype,`subHighlighted`,void 0),Y=zh=N([_(`paint-menu`)],Y);var X={item:-1,open:!1,highlight:-1,sub:-1,subHighlight:-1,subActive:!1},Bh={left:2,top:2,right:1,bottom:1};function Vh(e,t){if(!e||!t)return!0;let n=t.x-e.x,r=t.y-e.y,{left:i,top:a,right:o,bottom:s}=Bh;return n>=-i&&n<=o&&r>=-a&&r<=s}var Hh=e=>!!e&&!(`separator`in e)&&!!e.entries,Z=(e,t)=>e[t]?.entries??[],Uh=e=>e.findIndex(e=>!(`separator`in e));function Wh(e,t,n){return{...X,item:t,open:!0,highlight:n?Uh(Z(e,t)):-1}}function Gh(e,t){let n=$e(t);return n?e.findIndex(({mnemonic:e})=>e?.toLowerCase()===n):-1}function Kh(e,t,n,r=NaN,i=`mouse`,a){let o=i===`touch`?NaN:r;if(e.open&&e.item===n){let t=e.touchOpened===n,r=o-(e.openedAt??NaN)<500&&Vh(e.openedFrom,a);return{...e,closeAtRelease:!t&&!r,openedAt:void 0,openedFrom:void 0,touchOpened:void 0,armed:void 0}}return{...Wh(t,n,!1),openedAt:o,openedFrom:a}}function qh(e){return e.closeAtRelease?X:Jh(e)}function Jh(e){return e.touchOpened===void 0?e:{...e,touchOpened:void 0}}function Yh(e,t,n,r=`mouse`){return e.item<0||e.item===n?e:e.open?{...Wh(t,n,!1),closeAtRelease:e.closeAtRelease,touchOpened:r===`touch`?n:void 0}:{...e,item:n}}function Xh(e,t,n){if(t===1)return[{...e,highlight:e.sub,subHighlight:n,subActive:!0},!1];if(n===e.highlight)return[e.subActive?{...e,subActive:!1,subHighlight:-1}:e,!1];let r=n===e.sub;return[{...e,highlight:n,...r?{sub:-1,subHighlight:-1,subActive:!1}:{}},!0]}function Zh(e,t){return t===1?{...e,subHighlight:-1}:e.sub>=0&&e.sub===e.highlight?e:{...e,highlight:-1}}function Qh(e,t){let n=Z(t,e.item),r=e.open&&Hh(n[e.highlight])?e.highlight:-1;return r===e.sub?e:{...e,sub:r,subHighlight:-1,subActive:!1}}function $h(e,t,n){return Hh(Z(t,e.item)[n])?{...e,highlight:n,sub:n,subHighlight:-1}:e}function eg(e,t,n,r,i){let a=Z(t,e.item),o=(n===1?a[e.sub]?.entries??[]:a)[r];return!o||`separator`in o||o.entries||!i(o)?{state:e}:{state:X,choose:o}}function tg(e){return e.open?X:e}function ng(e,t){return t===2&&e.open?e:e.item<0?{...e,armed:void 0}:X}function rg(e,t){return t===2&&e.open}function ig(e,t,n,r){if(r===`up`)return e.armed&&n.key===e.armed?{...X,item:0}:e;if(n.key===`Alt`||n.key===`F10`)return{...e,armed:n.key};let i=n.altKey&&!n.ctrlKey&&!n.metaKey?Gh(t,n):-1;return i>=0?Wh(t,i,!0):{...e,armed:void 0}}var ag=(e,t,n)=>(t+n+e.length)%e.length,og=e=>(e.ctrlKey||e.metaKey)&&!e.altKey&&!!$e(e);function sg(e,t,n){switch(n.key){case`ArrowRight`:case`ArrowLeft`:return{...e,item:ag(t,e.item,n.key===`ArrowRight`?1:-1)};case`ArrowDown`:case`ArrowUp`:case`Enter`:return Wh(t,e.item,!0);case`Escape`:case`Alt`:case`F10`:return X}if(og(n))return X;if(n.ctrlKey||n.metaKey||!n.altKey&&n.key.length!==1)return e;let r=Gh(t,n);return r>=0?Wh(t,r,!0):X}function cg(e,t){if(e.sub>=0){if(e.subActive&&e.subHighlight<0){let n=Z(t,e.item)[e.sub].entries;return{...e,subHighlight:Uh(n)}}return{...e,sub:-1,subHighlight:-1,subActive:!1}}return{...X,item:e.item}}function lg(e,t){let n=Z(t,e.item)[e.highlight];return{...e,sub:e.highlight,subHighlight:Uh(n.entries),subActive:!0}}function ug(e,t,n){let r=e.sub>=0&&e.subActive;if(!n&&r)return{...e,sub:-1,subHighlight:-1,subActive:!1};let i=Z(t,e.item);return n&&!r&&e.sub<0&&Hh(i[e.highlight])?lg(e,t):Wh(t,ag(t,e.item,n?1:-1),!0)}function dg(e,t,n,r){switch(n.key){case`Escape`:return{state:cg(e,t)};case`Alt`:case`F10`:return{state:X};case`ArrowLeft`:case`ArrowRight`:return{state:ug(e,t,n.key===`ArrowRight`)}}let i=n.altKey?Gh(t,n):-1;return i>=0?{state:Wh(t,i,!0)}:n.altKey?{state:e}:fg(e,t,n,r)}function fg(e,t,n,r){let i=Z(t,e.item),a=e.sub>=0&&e.subActive,o=a?i[e.sub].entries:i,s=Ih(o,a?e.subHighlight:e.highlight,n,r);switch(s.type){case`highlight`:return{state:a?{...e,subHighlight:s.index}:{...e,highlight:s.index,sub:-1,subHighlight:-1,subActive:!1}};case`choose`:return pg(e,t,o[s.index],{inSub:a,index:s.index});case`close`:return{state:X};default:return{state:e}}}function pg(e,t,n,{inSub:r,index:i}){return!r&&n.entries?{state:lg({...e,highlight:i},t)}:{state:X,choose:n}}function mg(e,t,n,r,i){return n.repeat&&(n.key===`Alt`||n.key===`F10`)?{state:e}:e.item<0?{state:ig(e,t,n,r)}:r===`up`?{state:e}:e.open?dg(e,t,n,i):{state:sg(e,t,n)}}function hg(e,t){if(e.item<0)return;let n=Z(t,e.item),r=n[e.sub],i=e.subHighlight>=0&&r?.entries?r.entries[e.subHighlight]:n[e.highlight];return e.open&&i&&!(`separator`in i)?i.helpText:``}function gg(e){return e.item>=0||e.armed?X:e}function Q({item:e}){return e>=0}function _g(e){return e===`touch`}function vg(e=window,t=setTimeout){let n={capture:!0},r=()=>{e.removeEventListener(`click`,i,n),e.removeEventListener(`pointerdown`,r,n),e.removeEventListener(`keydown`,r,n)},i=e=>{e.preventDefault(),e.stopImmediatePropagation(),r()};e.addEventListener(`click`,i,n),e.addEventListener(`pointerdown`,r,n),e.addEventListener(`keydown`,r,n),t(r,500)}var yg=e=>e instanceof HTMLTextAreaElement||e instanceof HTMLInputElement&&![`button`,`checkbox`,`radio`].includes(e.type)||e instanceof HTMLElement&&e.isContentEditable,bg=class extends g{constructor(...e){super(...e),this.entries=[],this.drawingContext=M,this.state=X,this.heldFromBar=!1,this.keepsContextMenu=!1,this.focusBefore=null,this.keyDownListener=e=>this.onKey(e,`down`),this.keyUpListener=e=>this.onKey(e,`up`),this.pointerDownListener=e=>this.onPagePointerDown(e),this.pointerUpListener=e=>this.onPagePointerUp(e),this.pointerCancelListener=()=>this.onPointerEnd(),this.contextMenuListener=e=>this.onPageContextMenu(e),this.resizeListener=()=>this.close(),this.blurListener=()=>this.onWindowBlur(),this.visibilityListener=()=>{document.hidden&&this.onWindowBlur()},this.isEnabled=e=>Fh(e,this.drawingContext)}static get styles(){return o`
      /* A larger font makes the bar higher (the app's own). */
      :host {
        background-color: var(--button-face);
        display: flex;
        flex-shrink: 0;
        min-height: 20px;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }

      ul {
        list-style-type: none;
        display: flex;
        margin: 0;
        padding: 1px 0;
      }

      li {
        padding: 1px 6px;
        position: relative;
      }

      /*
       * Measured in Windows 95 Paint: the item whose menu is open, and the
       * one that the keys mark, are navy with white text; an item under the
       * pointer shows nothing while the bar is not active.
       */
      li.active {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`keyup`,this.keyUpListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`pointerup`,this.pointerUpListener,!0),window.addEventListener(`pointercancel`,this.pointerCancelListener,!0),window.addEventListener(`contextmenu`,this.contextMenuListener,!0),window.addEventListener(`resize`,this.resizeListener),window.addEventListener(`blur`,this.blurListener),document.addEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity=Yt(e=>{e!==`press`&&!C(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`pointerup`,this.pointerUpListener,!0),window.removeEventListener(`pointercancel`,this.pointerCancelListener,!0),window.removeEventListener(`contextmenu`,this.contextMenuListener,!0),window.removeEventListener(`resize`,this.resizeListener),window.removeEventListener(`blur`,this.blurListener),document.removeEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity?.(),clearTimeout(this.subMenuTimer)}render(){let{state:e}=this;return m`
      <ul
        role="menubar"
        @contextmenu="${e=>e.preventDefault()}"
        @menu-pointer="${e=>this.onMenuPointer(e.detail)}"
      >
        ${this.entries.map((t,n)=>m`
            <li
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded="${e.open&&e.item===n}"
              class="${e.item===n?`active`:``}"
              @pointerdown="${e=>this.onItemPointerDown(e,n)}"
              @pointerup="${e=>this.onItemPointerUp(e)}"
              @pointerenter="${e=>this.onItemEnter(e,n)}"
              @mousedown="${e=>e.preventDefault()}"
            >
              ${_l(t.caption,t.mnemonic)}
              ${e.open&&e.item===n?m`<paint-menu
                      controlled
                      .label="${t.caption}"
                      .entries="${t.entries??[]}"
                      .drawingContext="${this.drawingContext}"
                      .highlighted="${e.highlight}"
                      .openSubmenu="${e.sub}"
                      .subHighlighted="${e.subHighlight}"
                    ></paint-menu>`:``}
            </li>
          `)}
      </ul>
    `}updated(e){let t=e.get(`state`);if(!t)return;let{state:n}=this;n.open&&(!t.open||t.item!==n.item)&&this.takeFocus(t.item<0||!t.open),Q(t)!==Q(n)&&this.dispatchEvent(new CustomEvent(`menu-bar-active`,{detail:Q(n),bubbles:!0,composed:!0}));let r=hg(n,this.entries);(Q(t)||Q(n))&&(r===this.helpText&&Q(n)||this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:r,bubbles:!0,composed:!0}))),this.helpText=r}close(){this.setState(X)}setState(e){Q(e)&&e.open||clearTimeout(this.subMenuTimer),e.open||this.restoreFocus(),this.state=e}apply({state:e,choose:t}){this.setState(e);let n=t?.instance?.execute;t&&n&&this.isEnabled(t)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:n.bind(t.instance),bubbles:!0,composed:!0}))}release(e,t){let n=this.state.open;this.apply(`state`in e?e:{state:e}),n&&!this.state.open&&_g(t)&&vg()}onWindowBlur(){this.setState(gg(this.state))}restartSubMenuDelay(){clearTimeout(this.subMenuTimer),this.subMenuTimer=setTimeout(()=>{this.setState(Qh(this.state,this.entries))},400)}onItemPointerDown(e,t){if(!this.isOnItem(e)||T(this))return;let n=e.target;n.hasPointerCapture?.(e.pointerId)&&n.releasePointerCapture(e.pointerId),this.resting=void 0,e.button===0&&(this.heldFromBar=!0,this.setState(Kh(this.state,this.entries,t,e.timeStamp,e.pointerType,{x:e.clientX,y:e.clientY})))}onItemPointerUp(e){this.isOnItem(e)&&e.button===0&&this.release(qh(this.state),e.pointerType)}onItemEnter(e,t){this.setState(Yh(this.state,this.entries,t,e.pointerType))}onMenuPointer(e){if(this.isResting(e))return;let{type:t,level:n,index:r,button:i,pointerType:a}=e,{state:o,entries:s}=this;if(t===`highlight`){let[e,t]=Xh(o,n,r);this.setState(e),t&&this.restartSubMenuDelay()}else t===`leave`?this.setState(Zh(o,n)):t===`click`&&n===0?this.setState($h(o,s,r)):t===`release`&&i===0&&this.release(eg(o,s,n,r,this.isEnabled),a)}isResting({type:e,clientX:t,clientY:n}){let{resting:r}=this;if(!r||e===`release`||e===`click`)return this.resting=void 0,!1;let i=`${t},${n}`;return r.at===void 0||i===r.at?(r.at=i,!0):(this.resting=void 0,!1)}isOnItem(e){let{menu:t}=this;if(!t||!e.composedPath().includes(t))return!0;let n=e.currentTarget,r=t=>e.clientX>=t.left&&e.clientX<t.right&&e.clientY>=t.top&&e.clientY<t.bottom;return r(n.getBoundingClientRect())&&!r(t.getBoundingClientRect())}isOnBar(e){let t=new Set(this.shadowRoot?.querySelectorAll(`li`));return e.composedPath().some(e=>t.has(e))}onPagePointerDown(e){this.isOnBar(e)?this.heldFromBar=e.button===0:rg(this.state,e.button)?(e.preventDefault(),e.stopImmediatePropagation(),this.keepsContextMenu=!0):this.setState(ng(this.state,e.button))}onPagePointerUp(e){this.onPointerEnd(),this.heldFromBar&&!this.isOnBar(e)&&this.release(tg(this.state),e.pointerType),e.button===0&&(this.heldFromBar=!1)}onPointerEnd(){let e=Jh(this.state);e!==this.state&&(this.state=e)}onPageContextMenu(e){(this.state.open||this.keepsContextMenu)&&(e.preventDefault(),e.stopImmediatePropagation()),this.keepsContextMenu=!1}mayTakeKey(e){if(!C(this)||T(this)||Pc()||rc(this.drawingContext)||e.isComposing)return!1;let t=e.composedPath(),n=t[0],r=t.includes(this.getApp()),i=n===window||n===document||n===document.body||n===document.documentElement;if(!r&&!i)return!1;let a=e.key===`Dead`||e.key.length===1&&!/^[a-z]$/i.test(e.key);return!(e.altKey&&a&&yg(n))}getApp(){return this.getRootNode().host??this}onKey(e,t){let n=this.state;if(!Q(n)&&!this.mayTakeKey(e)){n.armed&&this.setState({...n,armed:void 0});return}let r=mg(n,this.entries,e,t,this.isEnabled);this.apply(r);let i=r.state;i.open&&(i.item!==n.item||i.sub!==n.sub)&&(this.resting={}),(t===`down`&&Q(n)||!Q(n)&&Q(r.state)||t===`down`&&e.key===`F10`)&&(e.preventDefault(),e.stopImmediatePropagation())}async takeFocus(e){e&&(this.focusBefore=x());let{menu:t}=this;await t?.updateComplete,t?.isConnected&&t.takeFocus()}restoreFocus(){let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}};N([v({attribute:!1})],bg.prototype,`entries`,void 0),N([v({attribute:!1})],bg.prototype,`drawingContext`,void 0),N([y()],bg.prototype,`state`,void 0),N([b(`paint-menu`)],bg.prototype,`menu`,void 0),bg=N([_(`paint-menu-bar`)],bg);var xg=class extends g{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return m``}};xg=N([_(`paint-ruler`)],xg);var Sg=400,Cg=60,$=class extends g{constructor(...e){super(...e),this.orientation=`vertical`,this.position=0,this.visible=0,this.content=0,this.frozen=!1,this.length=0,this.resizeObserver=new ResizeObserver(([e])=>{let{width:t,height:n}=e.contentRect;this.length=Math.round(this.isVertical?n:t)}),this.onPointerDown=e=>{if(e.preventDefault(),e.button!==0||this.pressedPart||this.frozen)return;this.pointerId=e.pointerId,this.setPointerCapture(e.pointerId),this.pointer=this.getPointer(e);let t=this.getPart(this.pointer.along);if(this.pressedPart=t,t===`thumb`){let e=ch(this.trackLength,this.metrics);this.drag={pointer:this.pointer.along,offset:e?.offset??0,position:this.position}}else this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),Sg)},this.onPointerMove=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),e.buttons&1?(this.pointer=this.getPointer(e),this.drag&&this.moveThumb(this.drag,this.pointer)):this.endPress())},this.onPointerUp=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),this.endPress())},this.onKeyDown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||this.frozen)return;let t=_h(e.key,this.isVertical,this.metrics);t!==void 0&&(e.preventDefault(),e.stopPropagation(),this.requestPosition(t))},this.onContextMenu=e=>{e.preventDefault()}}static get styles(){return o`
      :host {
        display: flex;
        background-color: var(--button-face);
        color: var(--button-text);
        touch-action: none;
      }

      :host([orientation='vertical']) {
        flex-direction: column;
        width: 16px;
      }

      :host([orientation='horizontal']) {
        height: 16px;
      }

      /* A bar that is used with the keyboard shows that it has the focus. */
      :host(:focus-visible) {
        outline: 1px dotted var(--button-text);
        outline-offset: -2px;
      }

      /*
       * Measured in Windows 95 Paint: the arrow buttons and the thumb are
       * raised. They are the button face with a light line along the top
       * and the left of their inner edge, a dark one along the bottom and
       * the right, and the darkest color along the bottom and the right of
       * their outer edge. The outer edge is the light edge colour along the
       * top and the left (at True Color). The bottom and the right reach
       * into the corners.
       */
      div.button,
      div.thumb {
        box-sizing: border-box;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
      }

      div.button {
        flex: none;
        overflow: hidden;
      }

      :host([orientation='vertical']) div.button {
        width: 16px;
      }

      :host([orientation='horizontal']) div.button {
        height: 16px;
      }

      /*
       * Measured in Windows 95 Paint: a button that is held down is flat
       * with a dark line around it, and its arrow lies one pixel further
       * right and one further down.
       */
      div.button.pressed {
        box-shadow: inset 0 0 0 1px var(--button-dark);
      }

      div.button.pressed svg {
        transform: translate(1px, 1px);
      }

      svg {
        display: block;
        width: 16px;
        height: 16px;
        fill: currentColor;
        shape-rendering: crispEdges;
      }

      /*
       * The track is a chessboard of single pixels in the button face and
       * the light color. Measured in Windows 95 Paint: in both bars, the
       * light color lies on the pixels whose column and row on the screen
       * add up to an even number. Here the columns and rows are counted in
       * the window of the browser.
       */
      div.track {
        flex: 1;
        position: relative;
        min-width: 0;
        min-height: 0;
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.thumb,
      div.held-track {
        position: absolute;
      }

      :host([orientation='vertical']) div.thumb,
      :host([orientation='vertical']) div.held-track {
        left: 0;
        width: 100%;
      }

      :host([orientation='horizontal']) div.thumb,
      :host([orientation='horizontal']) div.held-track {
        top: 0;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the part of the track that is held
       * down, from the thumb to the end of the track, shows the chessboard
       * in the darkest color where it is light otherwise, and in the dark
       * color where it has the button face.
       */
      div.held-track {
        background-image: conic-gradient(
          var(--button-dark) 25%,
          var(--button-darker) 0 50%,
          var(--button-dark) 0 75%,
          var(--button-darker) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }
    `}get isVertical(){return this.orientation===`vertical`}get metrics(){let{position:e,visible:t,content:n}=this;return{position:e,visible:t,content:n}}get arrowLength(){return sh(this.length)}get trackLength(){return Math.max(0,this.length-2*this.arrowLength)}get thumb(){if(this.frozen)return;let e=ch(this.trackLength,this.metrics);return e&&this.dragOffset!==void 0?{...e,offset:this.dragOffset}:e}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`scrollbar`),this.tabIndex=0,this.resizeObserver.observe(this),this.addEventListener(`keydown`,this.onKeyDown),this.addEventListener(`pointerdown`,this.onPointerDown),this.addEventListener(`pointermove`,this.onPointerMove),this.addEventListener(`pointerup`,this.onPointerUp),this.addEventListener(`pointercancel`,this.onPointerUp),this.addEventListener(`lostpointercapture`,this.onPointerUp),this.addEventListener(`contextmenu`,this.onContextMenu)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),this.endPress()}updated(e){e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation),this.setAttribute(`aria-valuemin`,`0`),this.setAttribute(`aria-valuemax`,`${ah(this.metrics)}`),this.setAttribute(`aria-valuenow`,`${oh(this.position,this.metrics)}`)}render(){let e=this.isVertical;return m`
      ${this.renderButton(`start`,e?`M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z`:`M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z`)}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(`end`,e?`M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z`:`M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z`)}
    `}renderButton(e,t){let n=w({[this.isVertical?`height`:`width`]:`${this.arrowLength}px`});return m`
      <div class="button ${this.pressedPart===e&&this.isPressOver(e)?`pressed`:``}" style="${n}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="${t}" />
        </svg>
      </div>
    `}renderThumb(){let{thumb:e}=this;return e?m`<div
      class="thumb"
      style="${w(this.getTrackSpan(e.offset,e.length))}"
    ></div>`:m``}renderHeldTrack(){let{pressedPart:e,thumb:t}=this;return!t||e!==`track-before`&&e!==`track-after`||!this.isPressOver(e)?m``:m`<div class="held-track" style="${w(e===`track-before`?this.getTrackSpan(0,t.offset):this.getTrackSpan(t.offset+t.length,this.trackLength-t.offset-t.length))}"></div>`}getTrackSpan(e,t){return this.isVertical?{top:`${e}px`,height:`${t}px`}:{left:`${e}px`,width:`${t}px`}}getPart(e){let{arrowLength:t}=this;if(e<t)return`start`;if(e>=this.length-t)return`end`;let n=ch(this.trackLength,this.metrics),r=n?vh(e-t,n):0;return r===0?n?`thumb`:`track-after`:r<0?`track-before`:`track-after`}isPressOver(e){let{pointer:t}=this;return t?t.across>=0&&t.across<16&&t.along>=0&&t.along<this.length&&this.getPart(t.along)===e:!1}getPointer({clientX:e,clientY:t}){let{left:n,top:r}=this.getBoundingClientRect(),i=e-n,a=t-r;return this.isVertical?{along:a,across:i}:{along:i,across:a}}repeat(){this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),Cg)}step(){let{pressedPart:e}=this;if(!e||!this.isPressOver(e))return;let t=e===`start`||e===`end`?uh(this.metrics):dh(this.metrics),n=e===`start`||e===`track-before`;this.requestPosition(this.position+(n?-t:t))}moveThumb(e,t){let n=ch(this.trackLength,this.metrics);if(!n)return;let r=nh.across*16,i=nh.along*16;if(!(t.across>=-r&&t.across<16+r&&t.along>=-i&&t.along<this.length+i)){this.dragOffset=e.offset,this.restorePosition(e.position);return}let a=this.trackLength-n.length,o=e.offset+t.along-e.pointer;this.dragOffset=Math.min(a,Math.max(0,Math.round(o))),this.dragOffset===e.offset?this.restorePosition(e.position):this.requestPosition(lh(this.dragOffset,this.trackLength,n.length,this.metrics))}endPress(){clearTimeout(this.repeatTimer),this.repeatTimer=void 0,this.pressedPart=void 0,this.pointer=void 0,this.drag=void 0,this.dragOffset=void 0;let{pointerId:e}=this;this.pointerId=void 0,e!==void 0&&this.hasPointerCapture(e)&&this.releasePointerCapture(e)}requestPosition(e){this.restorePosition(oh(e,this.metrics))}restorePosition(e){e!==this.position&&this.dispatchEvent(new CustomEvent(`scroll-position`,{detail:e}))}};N([v({reflect:!0})],$.prototype,`orientation`,void 0),N([v({attribute:!1})],$.prototype,`position`,void 0),N([v({attribute:!1})],$.prototype,`visible`,void 0),N([v({attribute:!1})],$.prototype,`content`,void 0),N([v({type:Boolean,reflect:!0})],$.prototype,`frozen`,void 0),N([y()],$.prototype,`length`,void 0),N([y()],$.prototype,`pressedPart`,void 0),N([y()],$.prototype,`pointer`,void 0),N([y()],$.prototype,`dragOffset`,void 0),$=N([_(`paint-scroll-bar`)],$);var wg=class extends g{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
      /* A larger font makes the bar higher (the app's own). */
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        flex-shrink: 0;
        min-height: 23px;
        display: flex;
        padding: 2px 0 0 2px;
      }

      paint-inset-container {
        margin-left: 2px;
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
      }

      paint-inset-container.tool {
        max-width: 115px;
      }

      paint-inset-container.tool img {
        align-self: flex-start;
        margin-right: 3px;
        image-rendering: pixelated;
      }

      @media (prefers-color-scheme: dark) {
        img {
          filter: invert(1);
        }
      }
    `}render(){return m`
      <paint-inset-container corners="light"
        >${this.helpText}</paint-inset-container
      >
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAAOklEQVQokWPAAv5jE8QGmIhVSHXNFIP/SJiBAZX+z4BdnIGUsCEaEGsiVnV0iapB5uchbjN+moHhPwBmmBjumUjVpgAAAABJRU5ErkJggg=="
          alt=""
        />
        ${this.coordinateText}
      </paint-inset-container>
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPAQMAAAABGAcJAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAChJREFUCB1jYBJiYOJiYPoHJoUYgODXKhCpxMSgACZXMDAUgdm/VgEAbW0GLYF8fC8AAAAASUVORK5CYII="
          alt=""
        />
        ${this.areaText}
      </paint-inset-container>
    `}};N([v()],wg.prototype,`helpText`,void 0),N([v()],wg.prototype,`coordinateText`,void 0),N([v()],wg.prototype,`areaText`,void 0),wg=N([_(`paint-status-bar`)],wg);function Tg(e){return{...e,mnemonic:void 0}}var Eg=[Tg(jp),{separator:!0},Tg(Mp),Tg(Np),Tg(Pp),Tg(Fp),Tg(Ip),{separator:!0},Tg(Bm)];function Dg(e=document){let t=e.activeElement;for(;t;){if(t.localName===`paint-dialog-text-toolbar`)return!0;t=t.shadowRoot?.activeElement??null}return!1}function Og(e,t,n){let r=[],i=0;for(let a of e.split(`
`)){for(let e of kg(a,t,n))r.push({start:i+e.start,text:e.text});i+=a.length+1}return r}function kg(e,t,n){let r=[],i=0;for(;i<e.length&&n(e.slice(i))>t;){let a=jg(e,i,Ag(e,i,t,n));r.push({start:i,text:e.slice(i,a)}),i=a}return(i<e.length||r.length===0)&&r.push({start:i,text:e.slice(i)}),r}function Ag(e,t,n,r){let i=Mg(e,t);for(let a=Mg(e,i);a<=e.length&&r(e.slice(t,a))<=n;a=Mg(e,a))i=a;return i}function jg(e,t,n){if(e[n]===` `)return e[n-1]===` `?n:n+1;let r=e.lastIndexOf(` `,n-1)+1;return r>t?r:n}function Mg(e,t){return t+((e.codePointAt(t)??0)>65535?2:1)}function Ng(e,t){let n=0;for(;n+1<e.length&&e[n+1].start<=t;)n++;return{line:n,column:t-e[n].start}}function Pg(e,t,n,{inputType:r,data:i}){let a=r===`insertLineBreak`||r===`insertParagraph`?`
`:i;if(!(r.startsWith(`insert`)&&r!==`insertCompositionText`)||a===null)return;let o=a.split(/\r\n?/).join(`
`);return e.slice(0,t)+o+e.slice(n)}function Fg(e,t){return Math.max(1,Math.min(1+Math.round(e),t-3))}function Ig(e,t){let{line:n}=Ng(e,t.index),r=e[n-1],i=r&&r.start+r.text.length===e[n].start;return t.atLineEnd&&i&&e[n].start===t.index?n-1:n}function Lg(e,t,n){return 1+Math.round(n(e.text.slice(0,t-e.start)))}function Rg(e,t){let{start:n,text:r}=e[t],i=n+r.length;return{index:i,atLineEnd:e[t+1]?.start===i}}function zg(e,t,n,r){let{start:i,text:a}=e[t];for(let o=i;o<i+a.length;){let i=Hg(e[t],o);if(n<Lg(e[t],i,r))return{index:o};o=i}return Rg(e,t)}function Bg(e){return e===` `||e===`	`}function Vg(e,t){let n=e[t],r=e[t-1];return n===`
`||!Bg(n)&&(Bg(r)||r===`
`)}function Hg({start:e,text:t},n){return n+((t.codePointAt(n-e)??0)>65535?2:1)}function Ug(e,t,n){let r=n>0?t:t-2,i=(e.codePointAt(r)??0)>65535?2:1;return Math.max(0,Math.min(e.length,t+n*i))}function Wg(e,t,n,r,i){let a=Ig(t,n);switch(r){case`left`:return{index:Ug(e,n.index,-1)};case`right`:return{index:Ug(e,n.index,1)};case`lineStart`:return{index:t[a].start};case`lineEnd`:return Rg(t,a);case`textStart`:return{index:0};case`textEnd`:return{index:e.length};case`wordLeft`:case`wordRight`:return{index:Gg(e,n.index,r===`wordRight`)};default:{let e=a+(r===`down`?1:-1);return e<0||e>=t.length?n:zg(t,e,Lg(t[a],n.index,i),i)}}}function Gg(e,t,n){let r=t;do r+=n?1:-1;while(r>0&&r<e.length&&!Vg(e,r));return Math.max(0,Math.min(e.length,r))}function Kg(e,t,n,r,i){let a=Math.max(0,Math.min(e.length-1,Math.floor(n/r))),{start:o,text:s}=e[a],c=o,l=1/0;for(let n=o;n<=o+s.length;n=Hg(e[a],n)){let r=Math.abs(Lg(e[a],n,i)-t);r<l&&(c=n,l=r)}return c===o+s.length?Rg(e,a):{index:c}}function qg(e,t,n){let{start:r,text:i}=e;for(let a=r;a<r+i.length;){let r=Hg(e,a);if(t<Lg(e,r,n))return a;a=r}return r+i.length}function Jg(e,t,n,r,i,a){let o=Math.max(0,Math.min(t.length-1,Math.floor(r/i))),s=qg(t[o],n,a),c=t=>t>=0&&t<e.length&&!Bg(e[t])&&e[t]!==`
`,l=Math.min(s,e.length);if(!c(l))for(;l>t[o].start&&Bg(e[l-1]);)l--;for(;l>0&&c(l-1);)l--;let u=l;for(;c(u);)u++;for(;u<e.length&&Bg(e[u]);)u++;return{start:l,end:u}}function Yg(e,t,n,r){let i=[];return e.forEach((e,a)=>{let o=Math.max(t,e.start),s=Math.min(n,e.start+e.text.length);s>o&&i.push({line:a,left:Lg(e,o,r),right:Lg(e,s,r)})}),i}var Xg={isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},Zg={click:Xg,released:{isLost:!0,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},blocked:{isLost:!0,blocksTextCommands:!0,showsCaret:!1,keepsShortcuts:!1},sizeMessage:{isLost:!0,blocksTextCommands:!0,showsCaret:!0,keepsShortcuts:!0},fontsWindow:{isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1}};function Qg(e){return Zg[e]}var $g={ArrowLeft:[`left`,`wordLeft`],ArrowRight:[`right`,`wordRight`],ArrowUp:[`up`,void 0],ArrowDown:[`down`,void 0],Home:[`lineStart`,`textStart`],End:[`lineEnd`,`textEnd`]},e_={z:`undo`,x:`cut`,c:`copy`,v:`paste`,l:`selectAll`};function t_({key:e,code:t,ctrlKey:n,metaKey:r,shiftKey:i,altKey:a}){let o=n||r;if(a)return e===`Backspace`?{type:`undo`}:e===`Enter`||e===`Tab`?{type:`ignore`}:void 0;if(e in $g)return n_($g[e][+!!o],i);if(o)return r_(e,i);if(i&&e===`Delete`)return{type:`cut`};if(i&&e===`Insert`)return{type:`paste`};switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Tab`:return{type:`insert`,text:`	`};case`Backspace`:case`Delete`:return{type:`native`};case`Insert`:case`PageUp`:case`PageDown`:return{type:`ignore`}}return t===`NumpadAdd`||t===`NumpadSubtract`?{type:`ignore`}:void 0}function n_(e,t){return e?{type:`move`,move:e,extend:t}:{type:`ignore`}}function r_(e,t){switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Delete`:return{type:`deleteToLineEnd`};case`Insert`:return{type:`copy`};case`Backspace`:return{type:`ignore`}}let n=t?void 0:e_[e.toLowerCase()];return n?{type:n}:void 0}function i_({key:e,ctrlKey:t,metaKey:n,shiftKey:r},i){return i?n&&e.toLowerCase()===`v`:t&&e.toLowerCase()===`v`||r&&e===`Insert`}function a_(e,t,n){let r=0,i=Math.min(e.length,t.length);for(;r<i&&r<n&&e[r]===t[r];)r++;let a=0;for(;a<i-r&&e[e.length-1-a]===t[t.length-1-a];)a++;return{start:r,removed:e.slice(r,e.length-a),inserted:t.slice(r,t.length-a)}}function o_(e,t){let n=!t.inserted;if(e?.canJoin&&!e.inserted&&n){if(t.start+t.removed.length===e.start)return{...t,removed:t.removed+e.removed,canJoin:!0};if(t.start===e.start)return{...t,removed:e.removed+t.removed,canJoin:!0}}return{...t,canJoin:!0}}function s_(e,{start:t,removed:n,inserted:r}){return{text:e.slice(0,t)+n+e.slice(t+r.length),selectionStart:t,selectionEnd:t+n.length,undo:{start:t,removed:r,inserted:n,canJoin:!1}}}var c_=530,l_=`#000080`,u_=`#ffffff`,d_=class extends g{constructor(...e){super(...e),this.editingActive=!1,this.drawingContext=M,this.hasRoom=!0,this.keys=Xg,this.focusInListener=()=>this.updateCaret(),this.focusOutListener=()=>{requestAnimationFrame(()=>this.updateCaret())}}static get styles(){return o`
      /*
       * The box is placed from the upper left corner of the picture, so it
       * moves with the picture when that is scrolled. Measured in Windows
       * 95 Paint once, not built: a box made by a drag across a scroll and
       * left open stayed where it was on the screen while the picture was
       * scrolled, and the text then landed in the picture where the box
       * stood.
       */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      /* The field lays out the user's text, see userTextStyles. */
      textarea {
        ${bh}
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 0;
        /*
         * The lines begin in the second column of the box. Measured in
         * Windows 95 Paint: a line takes characters as long as they are at
         * most two pixels narrower than the box.
         */
        padding: 0 1px;
        /* Lines break as near as the browser can to getLines(). */
        white-space: break-spaces;
        overflow-wrap: break-word;
        background-color: transparent;
        color: transparent;
        caret-color: transparent;
        resize: none;
        outline: 0;
        /* The pointer of a frame that is held, see the canvas. */
        cursor: var(--held-cursor, text);
        overflow: hidden;
      }

      /* The selection is drawn with the text, see drawSelection(). */
      textarea::selection {
        background-color: transparent;
        color: transparent;
      }

      div.caret {
        position: absolute;
        top: 0;
        left: 0;
        width: 2px;
        background-color: white;
        mix-blend-mode: difference;
        pointer-events: none;
        animation: blink ${c_*2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;Nu(this,this),this.togglePageListeners(!0),t.addEventListener(`beforeinput`,e=>{e.inputType===`historyUndo`&&this.undo(),e.inputType.startsWith(`history`)&&(e.preventDefault(),e.stopImmediatePropagation())}),t.addEventListener(`beforeinput`,e=>this.keepTextBefore(e)),t.addEventListener(`compositionstart`,()=>{this.textBeforeComposition=this.getTextNow()}),t.addEventListener(`compositionend`,()=>{this.settleText(this.textBeforeComposition),this.textBeforeComposition=void 0,this.drawPreview(),this.updateCaret()});for(let e of[`dragstart`,`drop`])t.addEventListener(e,e=>e.preventDefault());t.addEventListener(`input`,e=>{this.growTextBox(e),requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()}),t.addEventListener(`keydown`,e=>{this.onKeyDown(e);let{element:t}=this.drawingContext,n=e.key===`Enter`&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.metaKey;t?.holdsTextBox&&n?(e.preventDefault(),t.releaseTextBox?.()):e.key===`Escape`&&this.mayDiscardOnEscape()&&this.discardTextBox()}),this.listenToPointer(t);for(let e of[`input`,`selectionchange`,`keyup`,`pointerup`])t.addEventListener(e,()=>this.updateCaret());t.addEventListener(`selectionchange`,()=>{this.drawingContext.text.active&&this.drawPreview()}),t.addEventListener(`focus`,()=>this.updateCaret()),t.addEventListener(`blur`,e=>{this.keepKeys(e),this.updateCaret()})}mayDiscardOnEscape(){let{element:e}=this.drawingContext,t=rc(this.drawingContext);return!T(this)&&(!t||!!e?.endedTextBoxDrag)}keepKeys({relatedTarget:e}){e||this.takeKeysBack()}takeKeysBack(){let e=C(this)&&!T(this)&&!this.keys.isLost;this.drawingContext.text.active&&e&&this.textarea?.focus({preventScroll:!0})}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`focusin`,this.focusInListener),t(`focusout`,this.focusOutListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0),this.stopFollowingActivity=Yt(()=>{C(this)&&S(x())!==S(this)&&this.takeKeysBack()})}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1),this.stopFollowingActivity?.()}getTextNow(){let{textarea:e}=this;if(!e)return;let{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i}=e;return{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i,lines:this.countLines()}}keepTextBefore(e){if(T(this)||this.drawingContext.element?.holdsTextBox){e.preventDefault();return}let t=this.getTextNow(),n=t?Pg(t.value,t.selectionStart,t.selectionEnd,e):void 0;t!==void 0&&n!==void 0&&this.getGrownHeight(t.lines,this.countLines(n))===void 0&&e.cancelable?e.preventDefault():this.textBefore=t}growTextBox({isComposing:e}){let t=this.textTaken&&{...this.textTaken,lines:this.countLines(this.textTaken.value)},n=this.textBefore??t;this.textBefore=void 0,e||this.settleText(n)}getGrownHeight(e,t){let{canvas:n,text:r}=this.drawingContext,i=Ns(r);if(!n||!i)return i?.height??0;let{pitch:a}=this.getFont(),o=Os(n,In(this.drawingContext));return this.hasRoom?ks(i,e,t,a,o):Ls(i,a,o)}measureRoom(){let{previewContext:e,text:t}=this.drawingContext,n=Ns(t);!e||!n?this.hasRoom=!0:(this.hasRoom=Fs(n,ec(e,t),this.getFont().pitch,t.reach),this.measuredSize={width:n.width,height:n.height})}measureRoomAgain(){let{previewContext:e,text:t}=this.drawingContext,n=Ns(t),r=this.measuredSize,i=!!n&&!!r&&(n.width!==r.width||n.height!==r.height);!this.hasRoom&&i&&e&&(this.measureRoom(),this.hasRoom&&this.textarea&&(this.textarea.value=``,this.forgetText()))}forgetText(){this.textTaken={value:``,selectionStart:0,selectionEnd:0,selectionDirection:`none`,lines:0},this.textUndo=void 0,this.caretAtLineEnd=void 0}settleText(e){let{textarea:t}=this,{element:n,text:r}=this.drawingContext;if(!e||!t||!Ns(r))return;let i=T(this)||n?.holdsTextBox?void 0:this.getGrownHeight(e.lines,this.countLines());i===void 0?(t.value=e.value,t.setSelectionRange(e.selectionStart,e.selectionEnd,e.selectionDirection)):(this.keepUndo(e),i>(r.height??0)&&(this.textUndo=void 0),this.textTaken=this.getTextNow(),i!==r.height&&(r.height=i,D(n)))}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;this.editingActive&&!n.active&&this.commitTextBox(),this.style.display=n.active?`block`:`none`,!this.editingActive&&n.active?(this.forgetText(),this.giveKeysBack(),this.measureRoom()):n.active&&this.measureRoomAgain(),this.editingActive=n.active;let r=!Dg()&&!this.keys.isLost;return e&&t&&n.active&&r&&(this.textarea?.focus({preventScroll:!0}),this.textarea?.scroll(0,0)),m`<textarea style="${w(this.getTextAreaStyle())}"></textarea>
      <div class="caret" hidden></div>
      <paint-context-menu
        label="Text"
        .entries="${Eg}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>`}updated(e){super.updated(e),this.drawingContext.text.active&&this.drawPreview(),this.updateCaret()}updateCaret(){let{caret:e,textarea:t}=this,{previewContext:n}=this.drawingContext;if(!e||!t||!n)return;let r=this.shadowRoot?.activeElement===t;if(e.hidden=!this.drawingContext.text.active||!this.hasRoom||this.isTooNarrowForCaret()||!r&&!this.keys.showsCaret,e.hidden)return;let i=this.getLines(),a=this.getCaret(),o=Ig(i,a),s=a.index-i[o].start,{font:c,pitch:l}=this.getFont();n.font=c;let{width:u}=n.measureText(i[o].text.slice(0,s)),{x:d=0,y:f=0,width:p=0}=this.drawingContext.text,ee=d+Fg(u,p);e.style.transform=`translate(${ee}px, ${f+o*l}px)`,e.style.height=`${l}px`;for(let t of e.getAnimations())t.currentTime=0}isTooNarrowForCaret(){let{previewContext:e,text:t}=this.drawingContext;return!!e&&Ps(t.width??0,ec(e,t))}getFont(){let{previewContext:e,text:t}=this.drawingContext;if(e)return Qs(e,t);let n=Ys(t.size);return{font:``,pixels:n,pitch:n,baseline:n}}countLines(e=this.textarea?.value??``){return e?this.getLines(e).length:0}getLines(e=this.textarea?.value??``){let{previewContext:t,text:n}=this.drawingContext;return t?(t.font=this.getFont().font,Og(e,(n.width??0)-2,e=>t.measureText(e).width)):Og(e,1/0,()=>0)}getTextAreaStyle(){let{width:e,height:t,x:n,y:r,font:i,bold:a,italic:o,underline:s}=this.drawingContext.text,{pixels:c,pitch:l}=this.getFont();return{width:`${e}px`,height:`${t}px`,transform:`translate(${n}px, ${r}px)`,"font-family":Ks(i),"font-size":`${c}px`,"font-weight":a?`bold`:`normal`,"font-style":o?`italic`:`normal`,"text-decoration":s?`underline`:`none`,"line-height":`${l}px`}}drawPreview(){this.drawingContext.previewContext&&(O(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext),this.drawSelection(this.drawingContext.previewContext))}commitTextBox(){this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context&&(this.editingActive=!1,O(this.drawingContext.previewContext),this.textarea.value!==``&&this.drawTextBox(this.drawingContext.context),this.textarea.value=``,this.endTextBox(),this.drawingContext.history?.commitIfChanged())}discardTextBox(){let{previewContext:e,text:t}=this.drawingContext;this.editingActive&&this.textarea&&(this.editingActive=!1,t.active=!1,ys(this.drawingContext),O(e),this.textarea.value=``,this.endTextBox(),D(this.drawingContext.element))}endTextBox(){A(this.drawingContext.element),this.updateCaret()}drawTextBox(e){let{x:t=0,y:n=0,width:r=0,height:i=0}=this.drawingContext.text;if(this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t,n,r,i)),!this.hasRoom)return;let a=Ti(this.drawingContext.colors.primary,1,this.drawingContext);if(!this.drawingContext.blackAndWhite){this.drawLetters(e,t,n,a);return}let o=document.createElement(`canvas`);o.width=r,o.height=i;let s=o.getContext(`2d`),c=Di(a);if(!s||!c||r<=0||i<=0)return;this.drawLetters(s,0,0,a);let l=e.getImageData(t,n,r,i);Fi(s.getImageData(0,0,r,i).data,l.data,c),e.putImageData(l,t,n)}drawLetters(e,t,n,r){let{width:i=0,height:a=0}=this.drawingContext.text,o=this.getLines(),{font:s,pitch:c,baseline:l}=Qs(e,this.drawingContext.text);e.save(),e.beginPath(),e.rect(t,n,i,a),e.clip(),e.font=s,e.fillStyle=r,o.forEach(({text:r},i)=>{let a=e.measureText(r).width,o=n+i*c+l;e.fillText(r,t+1,o),this.drawingContext.text.underline&&e.fillRect(t+1,o+1,a,1)}),e.restore()}getCaret(){let{textarea:e}=this;if(!e)return{index:0};let{selectionStart:t,selectionEnd:n,selectionDirection:r}=e,i=r===`backward`?t:n;return{index:i,atLineEnd:this.caretAtLineEnd===i}}getAnchor(){let{textarea:e}=this;return e?e.selectionDirection===`backward`?e.selectionEnd:e.selectionStart:0}select(e,t){let{textarea:n}=this;if(!n)return;this.takeKeys(),this.caretAtLineEnd=t.atLineEnd?t.index:void 0;let r=t.index<e;n.setSelectionRange(Math.min(e,t.index),Math.max(e,t.index),r?`backward`:`forward`),this.drawPreview(),this.updateCaret()}getMeasure(){let{previewContext:e}=this.drawingContext;if(!e)return()=>0;let{font:t}=this.getFont();return n=>(e.font=t,e.measureText(n).width)}onKeyDown(e){let t=T(this)||e.isComposing?void 0:t_(e);t&&(e.stopPropagation(),this.drawingContext.element?.holdsTextBox?e.preventDefault():t.type===`native`||t.type===`paste`&&i_(e,p_())||(e.preventDefault(),this.runCommand(t)))}async runCommand(e){let{textarea:t}=this;if(t)switch(e.type){case`move`:{let n=Wg(t.value,this.getLines(),this.getCaret(),e.move,this.getMeasure());this.select(e.extend?this.getAnchor():n.index,n);return}case`insert`:this.changeText(t.selectionStart,t.selectionEnd,e.text);return;case`deleteToLineEnd`:this.deleteToLineEnd();return;case`undo`:this.undo();return;case`cut`:await this.cut();return;case`copy`:await this.copy();return;case`paste`:await this.paste();return;case`selectAll`:this.selectAll();return}}deleteToLineEnd(){let e=this.getLines(),t=this.getCaret(),{start:n,text:r}=e[Ig(e,t)];t.index<n+r.length&&this.changeText(t.index,n+r.length,``)}changeText(e,t,n,r=[e+n.length,e+n.length],i=!0){let{textarea:a}=this,o=this.getTextNow();if(!a||!o||T(this))return!1;let s=o.value.slice(0,e)+n+o.value.slice(t);if(this.getGrownHeight(o.lines,this.countLines(s))===void 0)return!1;let c=this.textUndo;return this.takeKeys(),a.value=s,a.setSelectionRange(...r,`forward`),this.caretAtLineEnd=void 0,this.settleText(o),i||(this.textUndo=c),this.drawPreview(),this.updateCaret(),!0}keepUndo(e){let t=this.textarea?.value;t!==void 0&&t!==e.value&&(this.textUndo=o_(this.textUndo,a_(e.value,t,e.selectionStart)))}releaseKeys(){this.loseKeys(Qg(`released`))}loseKeys(e){this.keys=e,Dg()&&f_(),this.textarea?.blur(),this.updateCaret()}blockKeys(){this.loseKeys(Qg(`blocked`))}selectAllWithoutKeys(){let{textarea:e}=this;this.loseKeys(Qg(`sizeMessage`)),e&&this.select(e.value.length,{index:0})}giveKeysBack(){this.keys=Qg(`click`)}takeKeysToFontsWindow(){this.drawingContext.text.active&&Dg()&&(this.keys=Qg(`fontsWindow`)),this.updateCaret()}blocksTextCommands(){return this.keys.blocksTextCommands}takeKeys(){!this.keys.isLost&&!Dg()&&this.textarea?.focus({preventScroll:!0})}keepsShortcuts(){return this.keys.keepsShortcuts}hasSelection(){let{textarea:e}=this;return!!e&&e.selectionStart!==e.selectionEnd}undo(){if(this.blocksTextCommands())return;let{textarea:e,textUndo:t}=this;if(!e||!t)return;let{selectionStart:n,selectionEnd:r,undo:i}=s_(e.value,t),{start:a,inserted:o}=t;this.changeText(a,a+o.length,t.removed,[n,r],!1)&&(this.textUndo=i)}getSelectedText(){let{textarea:e}=this;return e?e.value.slice(e.selectionStart,e.selectionEnd):``}async copy(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection())}async writeSelection(){let e=this.getSelectedText();if(!e)return!1;try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}async cut(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection()&&this.clearSelection())}async paste(){if(this.blocksTextCommands())return;let{textarea:e}=this,t=``;try{t=await navigator.clipboard.readText()}catch{}e&&t&&this.changeText(e.selectionStart,e.selectionEnd,t.split(/\r\n?/).join(`
`))}clearSelection(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.hasSelection()&&this.changeText(e.selectionStart,e.selectionEnd,``)}selectAll(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.select(0,{index:e.value.length})}listenToPointer(e){e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),e.addEventListener(`mousedown`,e=>this.onMouseDown(e)),e.addEventListener(`pointermove`,e=>{this.dragAnchor!==void 0&&e.buttons&1&&this.select(this.dragAnchor,this.getCaretAtPointer(e))});for(let t of[`pointerup`,`pointercancel`])e.addEventListener(t,()=>this.dragAnchor=void 0)}getPointInBox({clientX:e,clientY:t}){let{left:n,top:r}=this.textarea?.getBoundingClientRect()??{left:0,top:0};return{x:Math.floor(e-n),y:Math.floor(t-r)}}getCaretAtPointer(e){let{x:t,y:n}=this.getPointInBox(e);return Kg(this.getLines(),t,n,this.getFont().pitch,this.getMeasure())}onPointerDown(e){let{textarea:t}=this;t&&!T(this)&&(e.button===2?(e.preventDefault(),this.keys.isLost||t.focus({preventScroll:!0}),this.menuPosition={x:e.clientX,y:e.clientY}):e.button===0&&t.setPointerCapture(e.pointerId))}onMouseDown(e){let{textarea:t}=this;if(e.preventDefault(),!t||T(this)||e.button!==0)return;if(this.giveKeysBack(),t.focus({preventScroll:!0}),e.detail===2){let{x:n,y:r}=this.getPointInBox(e),{start:i,end:a}=Jg(t.value,this.getLines(),n,r,this.getFont().pitch,this.getMeasure());this.select(i,{index:a});return}let n=this.getCaretAtPointer(e),r=e.shiftKey?this.getAnchor():n.index;this.select(r,n),this.dragAnchor=r}drawSelection(e){let{textarea:t}=this,{x:n=0,y:r=0,width:i=0,height:a=0}=this.drawingContext.text;if(!t||!this.hasRoom||!this.hasSelection())return;let o=this.getLines(),{font:s,pitch:c,baseline:l}=Qs(e,this.drawingContext.text),u=Yg(o,t.selectionStart,t.selectionEnd,this.getMeasure());e.save(),e.beginPath(),e.rect(n,r,i,a),e.clip();for(let{line:t,left:i,right:a}of u){let u=r+t*c;e.save(),e.beginPath(),e.rect(n+i,u,a-i,c),e.clip(),Do(e,l_),e.fillRect(n+i,u,a-i,c),e.font=s,Do(e,u_),e.fillText(o[t].text,n+1,u+l),e.restore()}e.restore()}};N([v()],d_.prototype,`drawingContext`,void 0),N([b(`textarea`)],d_.prototype,`textarea`,void 0),N([b(`div.caret`)],d_.prototype,`caret`,void 0),N([y()],d_.prototype,`menuPosition`,void 0),d_=N([_(`paint-text-area`)],d_);function f_(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;e?.blur()}function p_(){return/Mac/.test(navigator.platform)}var m_=class extends g{static get styles(){return o`
      :host {
        display: inline-block;
        box-sizing: border-box;
        width: 25px;
        height: 25px;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-light);
        border-left: 1px solid var(--button-light);
        background-color: var(--button-face);
        image-rendering: pixelated;
      }

      div.wrapper {
        height: 100%;
        border: 1px solid var(--button-dark);
        border-top: 1px solid var(--button-face);
        border-left: 1px solid var(--button-face);
        box-sizing: border-box;
      }

      div.tool {
        display: inline-block;
        width: 16px;
        height: 16px;
        background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAAQCAMAAADODVF7AAAAPFBMVEUAAAAAAP8AracA//////8AAAAAAIAAAP8AgAAAgIAAracA//8R/P925P+qAADU/wDx/6/+//z///7///9MKWy9AAAABXRSTlMAAAAAAMJrBrEAAAKhSURBVFjDtZcJcsMgDEVlnJ/Fbpou979rWQRIIBKSTNV2MnXB6D+0lSgYqHwcnjQSBkB9Er8vPSO5BbNnkTbEhxhv5/ORfZh7f1qMNwHwqcD1ei0IeA0+PyG24HzGHQXFpdaYYrqsMQBxq5MAwurBBiEuHC98aZ1LS4L8YPgHAHmPYGFsl/pp+gKRf5C/02daga9g/reyARss/QMATM8AsKyn3X/VkKUui5SP1euSDcpaANW5xlGoZxqCyjmh/1wBYNs23NOfCTCA220EYPe2ApfLBRoALP09gH5NAyC/SuFpwhiDqGaHsv4IIMkM+qWLheizAOL9U9R/RAEAIwREik4AgJmqIGO9zUREQNEfACShSX/w0ekK+DSAEAB7AIDjMRDIADoCMqdFDegFwbpbGpQWHRN2Cgj9xACyfv86R82VWTXA6x8C8AGwegBBfyBQyngDQHYV2QXeB4Dx9ccDWemZXeYM4KcbXL0x0gAwB2Dfl9U/OCbDAABIAyj18G0Autr0OXIIznv3o8cZABX9KQI8BhFHaQ7gIpkBiK4nmqqvAR+nZaFMQESAIqAHq4OohwMAoPkUEH/ra28FwGeKkho7oUstoe0IpU1YAPAbDRwB67oyAa4Boy7VqLYBQPe6mSJoJn9NgQQgnynG3SjQ9fpVoyy9WgHANzKAEwOg2gXQzALy7ZMAZETMt0GyBiF1GRVAnoRc0u+cswlEJ30NJQ3gByoC1trnhVcwRpoOQDsImb3j8SCki8y90RGamgv6XbWWQAIAGgHwTWBZYhXIcwegJxitqK0BvX/GP0+T/wxNzs76hNAQvdDNABBjI90S0TgCFg0AMmS7G+26QGuglwDQywDctkn9rq25wqniY7ZUAxZF4IGgOgfA1tamxCM9f65ALLCME2qOAAAAAElFTkSuQmCC');
        background-repeat: no-repeat;
        margin: 2px;
      }

      @media (prefers-color-scheme: dark) {
        div.tool {
          background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAAQCAMAAADODVF7AAAAPFBMVEXAwMD///8AAIAAAP8AgAAAgIAAracA//8R/P925P+qAADAwMDCwsLHx8fPz8/U/wDx/6/+//z///7////+6RXUAAAAAnRSTlMAAHaTzTgAAAJxSURBVFjDpZeLesMgCEYxbe06duf933VeIyAa07J9a2dM5D8CEnDRyPEPZSBND7GZRJQuISJoU0P5X3faaF9oNinb0gOh3NH+HujvAIBcN2p7PB4aAb6/8xG8Xj/mAGxnyPg2pHQGQJw9uKHuGGLbtTSiCWTsEOVHwwMA+AQAGnx/Xr8Dfhflhctv/iwO/0TD4nQa8SgB0AwAqqzgAC738KND1oxgsrNBmA2AP17OBl0D1LrE9V8bAPR+J2DqlwTw+3sE4B4s3H273Wjg8WDPaTSoLtRHCTz7dDgqglx/cjrLjPrrpnL95wBA2X+X9G88w3sA5M4AIPM26je4n9JFwK4/Op10fmX9hUCLAHcewD1HQNS/bdxrTWDAowcgwdC8tEQAZMQPByD0ZwBVfyuLZcsAzBoQ9A8BxAAIAKL+nQD1VWAUD68DOKispf5X/TkDPqt+XzKZyqM5AFwAADEC0srbxgj0AIb58DIAWW2MHInOB/erx/Wsb/qBLZsrfpLfiqSRAS16Lm8X1wjwuOaO0Wo/QNMSYKcAu9bX3gagKCjdHtMfgsh7Uk2DOCY0AMwVE1kEZAKkDqpj/T0AdTquFEEz+VsKZABVAGt3q8Cmn7eIjACqNgAJf7ECuNyrL5sK253A7EAcAJDVdPUYdFYjxKodBwCWftEjNwKhjMoMIPxDHQF92lYANOuIukbIPDuOG6Fh49i91VQAYOiXs3cC+KP6YgYgHQJ2mlpbNq7Ws3ZxYmCWhhkAR2IsyI+nordm10LYvRmJCOj0s5Cl0dbQmv5lAG4ZgFMAwPum39nvwFo/trRyXQAsKh297hrvBlP7B7tDQGM5XMIEAAAAAElFTkSuQmCC');
        }
      }

      :host(.active),
      :host(:active:hover) {
        border: 1px solid var(--button-light);
        border-top: 1px solid var(--button-darker);
        border-left: 1px solid var(--button-darker);
        background-image: var(--selected-background);
      }

      :host(.active) div.wrapper,
      :host(:active:hover) div.wrapper {
        border: 1px solid var(--button-face);
        border-top: 1px solid var(--button-dark);
        border-left: 1px solid var(--button-dark);
      }

      :host(:active:hover) div.wrapper {
        background-color: var(--button-face);
      }

      :host(.active) div.tool {
        margin: 3px;
      }

      :host(:active:hover) div.tool {
        margin: 4px;
      }
    `}constructor(){super(),this.addEventListener(`pointerenter`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:this.tool?.helpText??``,bubbles:!0,composed:!0}))),this.addEventListener(`pointerleave`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})))}render(){return m`
      <div class="wrapper">
        <div
          class="tool"
          style="${w({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};N([v()],m_.prototype,`tool`,void 0),m_=N([_(`paint-tool`)],m_);var h_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
      ul {
        display: flex;
        justify-content: space-around;
        flex-wrap: wrap;
        list-style-type: none;
        padding: 0;
        margin: -4px 0 0 0;
      }

      li {
        margin-top: 8px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      li.selected {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      path {
        fill: currentColor;
      }
    `}render(){let{airbrushSize:e}=this.drawingContext;return m`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>m`
            <li
              class="${e===t?`selected`:``}"
              style="${w({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${w({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,D(this)}};N([v({type:Object})],h_.prototype,`drawingContext`,void 0),h_=N([_(`paint-tool-airbrush`)],h_);var g_=class extends g{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return m`<slot></slot>`}};g_=N([_(`paint-tool-bar`)],g_);var __=1100;function v_(e){return e!==`touch`}var y_=class{constructor(e){this.view=e,this.shown=!1,this.blocked=!1}move(e,t){e===void 0?this.reset():(e!==this.button||!this.shown&&!this.blocked)&&(this.button=e,this.blocked=!1,this.shown?this.view.show(e,t):(this.stopTimer(),this.timer=setTimeout(()=>{this.shown=!0,this.view.show(e,t)},__),this.view.hearPage(!0)))}press(){let e=this.button;this.reset(),this.button=e,this.blocked=!0}reset(){let e=this.timer!==void 0;this.stopTimer(),this.button=void 0,this.shown&&(this.shown=!1,this.view.hide()),e&&this.view.hearPage(!1)}stopTimer(){this.timer!==void 0&&(clearTimeout(this.timer),this.timer=void 0)}};function b_(e,t,n){let r=Math.round(t.width),i=Math.round(t.height),a=Math.min(e.x,n.right-r),o=e.y+23;return o+i>n.bottom&&(o=e.y-i),{x:Math.floor(Math.max(a,n.left)),y:Math.floor(Math.max(o,n.top))}}var x_=class extends g{constructor(){super(),this.drawingContext=M,this.toolTips=new y_({show:(e,t)=>this.toolTip={text:e.tooltip,hotSpot:t},hide:()=>this.toolTip=void 0,hearPage:e=>this.hearPage(e)}),this.onKeyDown=()=>this.toolTips.press(),this.onResize=()=>this.toolTips.reset(),this.onScroll=e=>{this.isMovedBy(e.target)&&this.toolTips.reset()},this.scrollTargets=[],this.addEventListener(`pointermove`,e=>this.onPointerMove(e)),this.addEventListener(`pointerleave`,()=>this.toolTips.reset()),this.addEventListener(`pointerdown`,()=>this.toolTips.press(),{capture:!0})}static get styles(){return o`
      :host {
        display: flex;
        flex-flow: row wrap;
        align-content: flex-start;
        justify-content: center;
      }

      paint-inset-container {
        width: 41px;
        height: 66px;
        margin-top: 3px;
        display: block;
      }

      paint-inset-container * {
        height: 100%;
      }

      paint-tool.unavailable {
        filter: saturate(0%) opacity(50%);
        pointer-events: none;
      }

      /*
       * Measured in Windows 95 Paint: the tool tip has a black frame of one
       * pixel and the background ffffe1, the text is black in the dialogs'
       * font, and there is no shadow. With that font, the tip is 17 pixels
       * high, the text's ink begins 5 pixels right of the frame's left
       * column and 4 rows below its top row, and 4 pixels lie between the
       * last ink column and the right frame column. The space around the
       * text gives that with the main page's font, whose line is 12 pixels
       * high; another font makes the tip as large as its text needs (the
       * application's own). The text keeps its own line height, direction,
       * writing mode and wrapping whatever the page sets.
       */
      .tool-tip {
        position: fixed;
        z-index: calc(var(--z-index-dialog) + 1);
        padding: 2px 2px 1px 4px;
        border: 1px solid black;
        background-color: rgb(255 255 225);
        color: black;
        line-height: normal;
        white-space: nowrap;
        direction: ltr;
        writing-mode: horizontal-tb;
        text-align: left;
        pointer-events: none;
      }
    `}render(){return m`
      ${kc.map(e=>m` <paint-tool
            .tool=${e}
            role="button"
            aria-label="${e.tooltip}"
            class="${this.drawingContext?.tool===e?`active`:``} ${e.instance?``:`unavailable`}"
            @click="${()=>this.selectTool(e)}"
          ></paint-tool>`)}
      <paint-inset-container corners="none">
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
      <div class="tool-tip" aria-hidden="true" ?hidden="${!this.toolTip}">
        ${this.toolTip?.text}
      </div>
    `}disconnectedCallback(){super.disconnectedCallback(),this.toolTips.reset()}updated(){let e=this.renderRoot.querySelector(`.tool-tip`);e&&this.toolTip&&this.placeToolTip(e,this.toolTip.hotSpot)}placeToolTip(e,t){let n=(t,n)=>{e.style.left=`${t}px`,e.style.top=`${n}px`};n(0,0);let r=e.getBoundingClientRect();n(100,100);let i=e.getBoundingClientRect(),a=(i.left-r.left)/100||1,o=(i.top-r.top)/100||1,s=b_(t,r,this.getToolTipBounds());n((s.x-r.left)/a,(s.y-r.top)/o)}onPointerMove(e){if(!v_(e.pointerType)||e.buttons!==0)return;let t=e.composedPath().find(e=>e instanceof m_);this.toolTips.move(t?.tool,{x:Math.floor(e.clientX),y:Math.floor(e.clientY)})}isMovedBy(e){if(e instanceof Document)return!0;let t=[this,...this.getShadowRoots().map(e=>e.host)];return e instanceof Element&&t.some(t=>e.contains(t))}hearPage(e){let t=this.ownerDocument.defaultView,n=this.scrollTargets.length>0;if(!t||e===n)return;let r={capture:!0};e&&(this.scrollTargets=[t,...this.getShadowRoots()]);let i=e?`addEventListener`:`removeEventListener`;t[i](`keydown`,this.onKeyDown,r),t[i](`resize`,this.onResize,r);for(let e of this.scrollTargets)e[i](`scroll`,this.onScroll,r);e||(this.scrollTargets=[])}getToolTipBounds(){let e=this.ownerDocument.documentElement,t={left:0,top:0,right:e.clientWidth,bottom:e.clientHeight},n=this.getApp();if(n){let e=n.getBoundingClientRect();t.left=Math.max(t.left,e.left),t.top=Math.max(t.top,e.top),t.right=Math.min(t.right,e.right),t.bottom=Math.min(t.bottom,e.bottom)}return t}getApp(){return this.getShadowRoots().find(e=>e.host.localName===`paint-app`)?.host}getShadowRoots(){let e=[],t=this.getRootNode();for(;t instanceof ShadowRoot;)e.push(t),t=t.host.getRootNode();return e}selectTool(e){(e!==Sc||this.drawingContext.magnifierSize===1)&&(this.drawingContext.text.active=!1,ys(this.drawingContext),Ac(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[_c,vc].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,D(this))}getToolHtml(e){return _c===e?m` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[Cc,wc].includes(e)?m` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[Tc,Dc,Ec,Oc].includes(e)?m` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[pc,mc,Sc].includes(e)?m` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:hc===e?m` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:bc===e?m` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:xc===e?m` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:vc===e?m` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};N([v()],x_.prototype,`drawingContext`,void 0),N([v({attribute:!1})],x_.prototype,`tool`,void 0),N([y()],x_.prototype,`toolTip`,void 0),x_=N([_(`paint-tool-box`)],x_);var S_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
      :host {
        display: grid;
        grid-template-columns: repeat(3, 12px);
        grid-template-rows: repeat(4, 12px);
        grid-gap: 4px 1px;
        padding: 2px 0;
        position: relative;
      }

      .selection {
        width: 5px;
        height: 12px;
        margin-left: 4px;
      }

      div.selected {
        color: var(--highlight-text);
      }

      svg {
        margin: 2px;
        width: 8px;
        height: 8px;
        position: absolute;
      }

      path {
        fill: currentColor;
      }

      .selected .selection {
        background-color: var(--highlight);
      }
    `}render(){return m`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>m`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,D(this)}};N([v()],S_.prototype,`drawingContext`,void 0),S_=N([_(`paint-tool-brush`)],S_);var C_=class extends g{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};N([v()],C_.prototype,`drawingContext`,void 0),C_=N([_(`paint-tool-color-preview`)],C_);var w_=class extends g{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 0;
      }

      li {
        box-sizing: border-box;
        height: 29px;
        padding: 3px 2px;
        margin-bottom: 3px;
      }

      li.selected {
        background-color: var(--highlight);
      }

      /* The second picture lies one pixel further left than the first. */
      li.transparent {
        padding-left: 1px;
      }

      svg {
        display: block;
        width: 35px;
        height: 23px;
        shape-rendering: crispEdges;
      }
    `}render(){return m`
      <ul>
        <li
          class="${this.getClasses(!0)}"
          @click="${()=>this.selectValue(!0)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM6,17h4v1H6zM16,18h1v1H16zM19,18h1v1H19zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v7H21zM28,8h2v5H28zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM31,12h3v1H31zM30,13h4v1H30zM29,14h4v1H29zM28,15h4v1H28zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM12,6h6v1H12zM12,7h5v2H12zM12,9h6v1H12zM12,10h5v1H12zM12,11h1v1H12zM1,17h4v1H1zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M18,4h16v1H18zM18,5h6v1H18zM31,5h3v7H31zM18,6h5v1H18zM6,7h1v9H6zM18,7h4v1H18zM18,8h3v8H18zM22,8h6v1H22zM22,9h1v6H22zM33,14h1v1H33zM32,15h2v1H32zM18,16h16v2H18z"
            />
          </svg>
        </li>
        <li
          class="${this.getClasses(!1)}"
          @click="${()=>this.selectValue(!1)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM27,4h1v1H27zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM19,14h1v5H19zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM27,16h1v2H27zM6,17h4v1H6zM16,18h1v1H16zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v4H21zM28,8h2v5H28zM21,12h2v1H21zM21,13h1v2H21zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,16h1v1H20zM20,17h3v1H20zM20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM21,16h1v1H21zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM19,13h1v1H19zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM18,4h9v1H18zM18,5h6v1H18zM12,6h11v1H12zM12,7h5v2H12zM18,7h4v1H18zM18,8h3v1H18zM12,9h9v1H12zM12,10h5v1H12zM18,10h3v2H18zM12,11h1v1H12zM19,12h2v1H19zM20,13h1v3H20zM22,16h5v1H22zM1,17h4v1H1zM23,17h4v1H23zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M6,7h1v9H6zM22,8h6v1H22zM22,9h1v3H22zM22,13h1v2H22z"
            />
          </svg>
        </li>
      </ul>
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){this.drawingContext.drawOpaque=e,D(this)}};N([v()],w_.prototype,`drawingContext`,void 0),w_=N([_(`paint-tool-draw-opaque`)],w_);var T_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px;
      }

      li {
        margin-bottom: 2px;
      }

      li .selection-wrapper {
        box-sizing: border-box;
        width: 14px;
        height: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: auto;
      }

      li.selected .selection-wrapper {
        background-color: var(--highlight);
      }

      li div.size {
        background-color: var(--button-text);
      }

      li.selected div.size {
        background-color: var(--highlight-text);
      }
    `}render(){return m`
      <ul>
        ${this.eraserSizes.map(e=>m`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${w(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,D(this)}};N([v()],T_.prototype,`drawingContext`,void 0),T_=N([_(`paint-tool-eraser-size`)],T_);var E_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 3px 2px;
      }

      li {
        height: 18px;
        width: 35px;
        margin-bottom: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      li.selected {
        background-color: var(--highlight);
      }

      li .item {
        width: 27px;
        height: 10px;
        box-sizing: border-box;
      }

      li .item.stroke {
        border: 1px solid var(--button-text);
      }

      li.selected .item.stroke {
        border-color: var(--highlight-text);
      }

      li .item.fill {
        background-color: var(--button-dark);
      }
    `}render(){return m`
      <ul>
        ${this.fillStyles.map(e=>m`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,D(this)}};N([v()],E_.prototype,`drawingContext`,void 0),E_=N([_(`paint-tool-fill-style`)],E_);var D_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 2px;
      }

      li {
        margin-top: 2px;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 10px;
        box-sizing: border-box;
      }

      li:nth-child(odd) {
        padding-bottom: 1px;
      }

      li div {
        width: 27px;
        background-color: var(--button-text);
      }

      li.selected {
        background-color: var(--highlight);
      }

      li.selected div {
        background-color: var(--highlight-text);
      }
    `}render(){return m`
      <ul>
        ${this.lineWidths.map(e=>m` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${w({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,D(this)}};N([v()],D_.prototype,`drawingContext`,void 0),D_=N([_(`paint-tool-line-width`)],D_);var O_=class extends g{constructor(...e){super(...e),this.drawingContext=M,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 2px 0 0;
      }

      li {
        margin: 0 0 3px;
        padding: 2px 0;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 13px;
        box-sizing: border-box;
      }

      li.selected {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      svg {
        width: 23px;
        height: 9px;
      }

      svg path {
        fill: currentColor;
      }
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return m` <ul>
      ${this.selections.map(e=>m`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){cc(this.drawingContext,e),this.drawingContext.tool=this.drawingContext.previousEditingTool,D(this)}};N([v()],O_.prototype,`drawingContext`,void 0),O_=N([_(`paint-tool-magnifier-size`)],O_),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),document.fonts.forEach(e=>{e.load().catch(()=>void 0)}),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));var k_=`paint-share-target`,A_=`/share-target`,j_=`image`,M_={"image/png":[`.png`],"image/x-png":[],"image/apng":[`.apng`],"image/jpeg":[`.jpg`,`.jpeg`,`.jfif`],"image/jpg":[],"image/pjpeg":[],"image/bmp":[`.bmp`,`.dib`],"image/x-bmp":[],"image/x-ms-bmp":[],"image/gif":[`.gif`],"image/webp":[`.webp`],"image/avif":[`.avif`],"image/x-icon":[`.ico`],"image/vnd.microsoft.icon":[],"image/ico":[],"image/icon":[]},N_=new Set([``,`application/octet-stream`]);function P_(e){let t=e.type.split(`;`)[0].trim().toLowerCase();if(!N_.has(t))return Object.keys(M_).includes(t);let n=e.name.lastIndexOf(`.`),r=n<0?``:e.name.slice(n).toLowerCase();return Object.values(M_).some(e=>e.includes(r))}function F_(e){return e.name===``?new File([e],jc,{type:e.type}):e}function I_(e){return e.getAll(j_).find(e=>typeof e!=`string`&&P_(e))}async function L_(e){let t=await e.match(A_,{cacheName:k_});if(await e.delete(k_),t)try{let e=I_(await t.formData());return e&&F_(e)}catch{return}}function R_(e,t,n){let{location:r,history:i,caches:a}=t;if(r.hash!==`#share-target`||!a)return;i.replaceState(i.state,``,r.pathname+r.search);let o=L_(a).catch(()=>void 0);e.addEventListener(`canvas-ready`,async()=>{let t=await o;t&&e.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e=>n(t,e).catch(()=>void 0)}))},{once:!0})}var z_=document.querySelector(`paint-app`);z_&&R_(z_,{location,history,caches:`caches`in window?caches:void 0},(e,t)=>op(e,void 0,t));