(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:ee}=Object,m=globalThis,te=m.trustedTypes,ne=te?te.emptyScript:``,re=m.reactiveElementPolyfillSupport,ie=(e,t)=>e,ae={toAttribute(e,t){switch(t){case Boolean:e=e?ne:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),m.litPropertyMetadata??=new WeakMap;var ce=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(ie(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ie(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ae:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ae:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};ce.elementStyles=[],ce.shadowRootOptions={mode:`open`},ce[ie(`elementProperties`)]=new Map,ce[ie(`finalized`)]=new Map,re?.({ReactiveElement:ce}),(m.reactiveElementVersions??=[]).push(`2.1.0`);var le=globalThis,ue=le.trustedTypes,de=ue?ue.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,fe=`$lit$`,pe=`lit$${Math.random().toFixed(9).slice(2)}$`,me=`?`+pe,he=`<${me}>`,ge=document,_e=()=>ge.createComment(``),ve=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ye=Array.isArray,be=e=>ye(e)||typeof e?.[Symbol.iterator]==`function`,xe=`[ 	
\f\r]`,Se=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ce=/-->/g,we=/>/g,Te=RegExp(`>|${xe}(?:([^\\s"'>=/]+)(${xe}*=${xe}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Ee=/'/g,De=/"/g,Oe=/^(?:script|style|textarea|title)$/i,ke=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),h=ke(1),Ae=ke(2),je=Symbol.for(`lit-noChange`),g=Symbol.for(`lit-nothing`),Me=new WeakMap,Ne=ge.createTreeWalker(ge,129);function Pe(e,t){if(!ye(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return de===void 0?t:de.createHTML(t)}var Fe=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=Se;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===Se?c[1]===`!--`?o=Ce:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=Te):(Oe.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=Te):o=we:o===Te?c[0]===`>`?(o=i??Se,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?Te:c[3]===`"`?De:Ee):o===De||o===Ee?o=Te:o===Ce||o===we?o=Se:(o=Te,i=void 0);let d=o===Te&&e[t+1].startsWith(`/>`)?` `:``;a+=o===Se?n+he:l>=0?(r.push(s),n.slice(0,l)+fe+n.slice(l)+pe+d):n+pe+(l===-2?t:d)}return[Pe(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Ie=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Fe(t,n);if(this.el=e.createElement(l,r),Ne.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Ne.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(fe)){let t=u[o++],n=i.getAttribute(e).split(pe),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ve:r[1]===`?`?He:r[1]===`@`?Ue:Be}),i.removeAttribute(e)}else e.startsWith(pe)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Oe.test(i.tagName)){let e=i.textContent.split(pe),t=e.length-1;if(t>0){i.textContent=ue?ue.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],_e()),Ne.nextNode(),c.push({type:2,index:++a});i.append(e[t],_e())}}}else if(i.nodeType===8){if(i.data===me)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(pe,e+1))!==-1;)c.push({type:7,index:a}),e+=pe.length-1}}a++}}static createElement(e,t){let n=ge.createElement(`template`);return n.innerHTML=e,n}};function Le(e,t,n=e,r){if(t===je)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ve(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=Le(e,i._$AS(e,t.values),i,r)),t}var Re=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ge).importNode(t,!0);Ne.currentNode=r;let i=Ne.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new ze(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new We(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Ne.nextNode(),a++)}return Ne.currentNode=ge,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},ze=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Le(this,e,t),ve(e)?e===g||e==null||e===``?(this._$AH!==g&&this._$AR(),this._$AH=g):e!==this._$AH&&e!==je&&this._(e):e._$litType$===void 0?e.nodeType===void 0?be(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==g&&ve(this._$AH)?this._$AA.nextSibling.data=e:this.T(ge.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Ie.createElement(Pe(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Re(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Me.get(e.strings);return t===void 0&&Me.set(e.strings,t=new Ie(e)),t}k(t){ye(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(_e()),this.O(_e()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Be=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=g,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=g}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=Le(this,e,t,0),a=!ve(e)||e!==this._$AH&&e!==je,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=Le(this,r[n+o],t,o),s===je&&(s=this._$AH[o]),a||=!ve(s)||s!==this._$AH[o],s===g?e=g:e!==g&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ve=class extends Be{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===g?void 0:e}},He=class extends Be{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==g)}},Ue=class extends Be{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=Le(this,e,t,0)??g)===je)return;let n=this._$AH,r=e===g&&n!==g||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==g&&(n===g||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},We=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){Le(this,e)}},Ge={M:fe,P:pe,A:me,C:1,L:Fe,R:Re,D:be,V:Le,I:ze,H:Be,N:He,U:Ue,B:Ve,F:We};(0,le.litHtmlPolyfillSupport)?.(Ie,ze),(le.litHtmlVersions??=[]).push(`3.3.0`);var Ke=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new ze(t.insertBefore(_e(),e),e,void 0,n??{})}return i._$AI(e),i},qe=globalThis,_=class extends ce{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ke(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return je}};_._$litElement$=!0,_.finalized=!0,qe.litElementHydrateSupport?.({LitElement:_}),(0,qe.litElementPolyfillSupport)?.({LitElement:_}),(qe.litElementVersions??=[]).push(`4.2.0`);var v=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},Je={attribute:!0,type:String,converter:ae,reflect:!1,hasChanged:oe},Ye=(e=Je,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function y(e){return(t,n)=>typeof n==`object`?Ye(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function b(e){return y({...e,state:!0,attribute:!1})}var Xe=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function x(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Xe(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return Xe(n,r,{get(){return a(this)}})}}var Ze;function Qe(e){return(t,n)=>Xe(t,n,{get(){return(this.renderRoot??(Ze??=document.createDocumentFragment())).querySelectorAll(e)}})}function $e(e,t,n){let r=e.indexOf(t),i=n>0?-1:e.length;return e[((r<0?i:r)+n+e.length)%e.length]}function et({key:e,code:t}){return/^[a-z]$/i.test(e)?e.toLowerCase():/^Key([A-Z])$/.exec(t)?.[1].toLowerCase()}var tt=`input, paint-button, a[href], [role="listbox"]`;function nt(e){return e.tagName===`INPUT`?!e.disabled&&(e.type!==`radio`||!!e.checked):!e.hasAttribute?.(`aria-disabled`)}function rt(e){let t=e;return t?.tagName===`INPUT`&&t.type===`text`}function it(e,t){let n=$e([...e?.querySelectorAll(tt)??[]].filter(nt),e?.activeElement,t);n?.focus(),rt(n)&&n.select()}function at(e,t,n=e[0]){return e.includes(t)?t:n}function ot(e){return[...e?.querySelectorAll(`paint-button`)??[]]}function st(e,t=e?.activeElement){let n=ot(e);return at(n,t,n.find(e=>e.hasAttribute(`default-button`)))}function ct(e,t=e.activeElement){let n=st(e,t);ot(e).forEach(e=>e.toggleAttribute(`default`,e===n))}function lt(e){ot(e).forEach(e=>e.toggleAttribute(`default`,!1))}function ut(e){let t=e?.activeElement;return t?.spaceHeld?t:void 0}function dt(e,t){let n=ut(e);return n!==void 0&&n!==t}function ft(e){return e===`Alt`||e===`AltGraph`}function pt({key:e,code:t}){return/^\d$/.test(e)?e:et({key:e,code:t})??/^Digit(\d)$/.exec(t)?.[1]}function mt(e){return t=>{let n=pt(t);return n===void 0?void 0:e[n]}}function ht(e,t){return e.ctrlKey||e.metaKey?!1:e.altKey||!rt(t)}function gt(e){return e?.tagName===`PAINT-BUTTON`||e?.tagName===`A`}function _t(e){let t=ut(e);return t?.forgetSpace(),t?.click(),t!==void 0}function vt(e){e.preventDefault(),e.stopImmediatePropagation()}function yt(e,t,n){if(e.key===`Escape`)return vt(e),n.cancels?.()===!1?ut(t)?.forgetSpace():_t(t)&&n.afterPress?n.afterPress(n.cancel):n.cancel(),!0;let r=e.composedPath()[0];if(e.key===`Enter`)return gt(r)||(e.preventDefault(),st(t)?.click()),!0;if(e.key===`Tab`){vt(e);let n=e.shiftKey?void 0:ut(t);return it(t,e.shiftKey?-1:1),n?.click(),!0}return bt(e,t,r,n)}function bt(e,t,n,{mnemonic:r,afterPress:i}){if(!ht(e,n))return!1;let a=r?.(e);return a?(vt(e),e.altKey&&_t(t)&&i?i(a):a(),!0):(e.altKey&&pt(e)!==void 0&&ut(t)?.forgetSpace(),!1)}function xt(e){return e.some(({tagName:e,disabled:t})=>e===`PAINT-BUTTON`||e===`INPUT`&&!t)}function St(e){let t=ut(e.currentTarget?.getRootNode?.());t?(e.preventDefault(),t.forgetSpace()):xt(e.composedPath())||e.preventDefault()}function Ct(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>e.shadowRoot?.querySelector(t)?.focus()))}function wt(e,t){e.updateComplete.then(()=>e.shadowRoot?.querySelector(t)?.focus())}function Tt(e,t,n){return e.find(e=>{let{x:r,y:i,width:a,height:o}=n(e);return t.x>=r&&t.x<r+a&&t.y>=i&&t.y<i+o})}function Et(e,t,n){return Math.max(0,Math.min(e,n-t))}function Dt(e,t,n,r){if(e+t<=r)return e;let i=n+3-t;return i>=0?i:Math.max(0,r-t)}function Ot(e,t,n){return e.bottom+t<=n?{top:e.bottom,covers:!1}:e.top-t>=0?{top:e.top-t,covers:!1}:{top:Math.max(0,n-t),covers:!0}}function kt(e,t,n){return e.right+t<=n?e.right:Math.max(0,e.left-t)}function At(e,t,n){let r=e.top-3;if(r+t<=n)return r;let i=e.bottom+3-t;return i>=0?i:Math.max(0,n-t)}function jt(e){let t=t=>t/e.scale,n=t(e.left),r=t(e.top),i=t(e.width),a=t(e.height),o=t(e.pageWidth),s=t(e.pageHeight);if(e.menuLeft!==void 0){let c=e.entry&&{top:t(e.entry.top),bottom:t(e.entry.bottom)};return{x:Dt(n,i,t(e.menuLeft),o)-n,y:c?At(c,a,s)-r:0}}let c=e.title&&{left:t(e.title.left),right:t(e.title.right),top:t(e.title.top),bottom:t(e.title.bottom)},l=c?Ot(c,a,s):{top:r,covers:!1};return{x:(c&&l.covers&&e.byPointer?kt(c,i,o):Et(n,i,o))-n,y:l.top-r}}function Mt(e,t){return!Number.isFinite(t)||t<=0?1:Math.round(e/t*1e3)/1e3}function S(e){let t=e??void 0;for(;t;){if(t.localName===`paint-app`)return t.isConnected?t:null;t=t.getRootNode().host}return null}function Nt(e){let t=e.getRootNode();return!!e.shadowRoot?.activeElement||t.activeElement===e}function Pt(e,t){let n=S(e);return!!t&&!(n&&Nt(n))&&t.localName!==`body`&&t.localName!==`html`&&S(t)!==n}function Ft(e,t,n,r,i=n){let a=r===`offset`?4:0;return{x:It(e.x,t.width,[n.x,n.x+n.width],[i.x,i.x+i.width]),y:It(e.y,t.height,[n.y,n.y+n.height-a],[i.y,i.y+i.height-a])}}function It(e,t,n,r){return t<=n[1]-n[0]?Math.max(n[0],Math.min(e,n[1]-t)):Math.max(r[0],Math.min(n[0],r[1]-t))}function Lt(e,t){return{x:e.x+Math.floor(e.width/2)-Math.floor(t.width/2),y:e.y+Math.floor(e.height/2)-Math.floor(t.height/2)}}var Rt={left:4,top:22,right:4,bottom:4};function zt(e){let{left:t,top:n,right:r,bottom:i}=Rt;return{x:e.x-t,y:e.y-n,width:e.width+t+r,height:e.height+n+i}}function Bt(e,t){let n=Math.max(e.x,0),r=Math.max(e.y,0),i=Math.min(e.x+e.width,t.width)-n,a=Math.min(e.y+e.height,t.height)-r;return i>0&&a>0?{x:n,y:r,width:i,height:a}:{...e}}function Vt({left:e,top:t,width:n,height:r}){return{x:e,y:t,width:n,height:r}}function Ht(e,t){let n=getComputedStyle(e),r=e.getBoundingClientRect(),i=Number.parseFloat(n.marginTop)*t,a=Number.parseFloat(n.marginRight)*t,o=Number.parseFloat(n.marginBottom)*t,s=Number.parseFloat(n.marginLeft)*t;return{x:r.left-s,y:r.top-i,width:r.width+s+a,height:r.height+i+o}}function Ut(e,t){let n=getComputedStyle(e),r=e.getBoundingClientRect(),i=e=>(Number.parseFloat(n.getPropertyValue(`padding-${e}`))+Number.parseFloat(n.getPropertyValue(`border-${e}-width`)))*t;return{x:r.left+i(`left`),y:r.top+i(`top`),width:r.width-i(`left`)-i(`right`),height:r.height-i(`top`)-i(`bottom`)}}function Wt(e){let t=S(e);if(!t)return;let n=e.getBoundingClientRect(),r=Mt(n.width,Number.parseFloat(getComputedStyle(e).width)),i=(e,t)=>({x:(e-n.left)/r,y:(t-n.top)/r}),a=e=>({...i(e.x,e.y),width:e.width/r,height:e.height/r}),o=Vt(t.getBoundingClientRect()),s=e.ownerDocument.body,c=s&&rn(Ht(t,r),Ut(s,r))?s.getBoundingClientRect():void 0,l=document.documentElement,u={width:l.clientWidth,height:l.clientHeight};return{dialog:e,size:{width:n.width/r,height:n.height/r},toOwn:i,toOwnBox:a,scale:r,app:a(o),room:a(Bt(o,u)),visible:a({x:0,y:0,...u}),body:c&&a(Vt(c))}}function Gt(e,t,n,r,i){let a=e.getBoundingClientRect?.(),o=t&&a?Ft(n,{width:i??a.width/t.scale,height:a.height/t.scale},t.room,r,t.visible):n;e.position={x:Math.round(o.x),y:Math.round(o.y)},e.moveWindow(),t&&a&&(Xt(t,a),Jt(t.dialog,e,r,i))}var Kt=class{constructor(e,t,n,r){this.dialog=e,this.window=t,this.kind=n,this.width=r,this.keep=()=>{let e=Wt(this.dialog);e&&(Gt(this.window,e,this.window.position,this.kind,this.width),en(this.dialog))}}hostConnected(){let e=S(this.dialog);!this.observer&&e&&(this.observer=new ResizeObserver(this.keep),this.observer.observe(e),globalThis.addEventListener(`resize`,this.keep))}hostDisconnected(){this.observer?.disconnect(),this.observer=void 0,globalThis.removeEventListener(`resize`,this.keep)}},qt=new WeakSet;function Jt(e,t,n,r){if(qt.has(e)||!(`addController`in e))return;qt.add(e);let i=e,a=new Kt(i,t,n,r);i.addController(a)}function Yt(e,t){let n=Wt(e),r=t?.getBoundingClientRect?.();n&&r&&Xt(n,r)}function Xt(e,t){let n={width:t.width/e.scale,height:t.height/e.scale};Qt(e.dialog,tn(n,e.visible,e.size,e.body))}var Zt=new WeakSet;function Qt(e,t){e.style.overflow=t?`auto`:``,Zt.has(e)||(Zt.add(e),(e.shadowRoot??e).addEventListener(`focusin`,t=>{let n=t.composedPath()[0];n instanceof Element&&$t(e,n)}))}function $t(e,t){let n=Wt(e);(e.style.overflow===`auto`||n&&nn(n.visible,n.size,n.body))&&t.scrollIntoView({block:`nearest`,inline:`nearest`})}function en(e){let t=e.shadowRoot?.activeElement??null;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;t&&$t(e,t)}function tn(e,t,n,r){return(e.width>n.width||e.height>n.height)&&(an(t,n)||nn(t,n,r))}function nn(e,t,n){return!!n&&an(n,t)&&on(e,t)&&!an(e,t)}function rn(e,t){return an({...e,x:e.x-t.x,y:e.y-t.y},t)}function an(e,t){return Math.abs(e.x)<=.5&&Math.abs(e.y)<=.5&&Math.abs(e.width-t.width)<=.5&&Math.abs(e.height-t.height)<=.5}function on(e,t){return e.x>=-.5&&e.y>=-.5&&e.x+e.width<=t.width+.5&&e.y+e.height<=t.height+.5}var sn={x:48,y:26},cn={x:24,y:26};function ln(e,t,n,r){let i=e.getRootNode().querySelector?.(`paint-menu-bar`);if(!t||!i)return;let a=Wt(e),o=i.getBoundingClientRect(),s=a?.toOwn(o.left,o.bottom)??{x:o.left-e.getBoundingClientRect().left,y:o.bottom-e.getBoundingClientRect().top};Gt(t,a,{x:s.x+n.x,y:s.y+n.y},`offset`,r)}function un(e,t,n){let r=Wt(e),i=t?.getBoundingClientRect?.();t&&r&&i&&Gt(t,r,Lt(n?r.toOwnBox(Vt(n.getBoundingClientRect())):zt(r.app),{width:i.width/r.scale,height:i.height/r.scale}),`centred`)}function dn(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>t(e.shadowRoot?.querySelector(`paint-window`)??void 0)))}function C(e=document){let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}var fn={pageUsedLast:!1};function pn(e,t){switch(t.kind){case`press`:case`focus`:return!t.app&&t.onBody?e:{active:t.app,pageUsedLast:!t.app};case`connect`:return!e.active&&!e.pageUsedLast&&t.onBody?{active:t.app,pageUsedLast:!1}:e;case`disconnect`:return e.active===t.app?{...e,active:void 0}:e}}var mn=fn,hn=new Set,gn=new Set,_n=new WeakMap;function vn(e){let t=mn.active;mn=pn(mn,e),mn.active!==t&&gn.forEach(t=>t(e.kind))}function yn(e){for(let t of e.composedPath()){let e=hn.has(t)?t:_n.get(t);if(e)return e}}var bn=e=>!e||e===window||e===document||e===document.body||e===document.documentElement,xn=()=>bn(document.activeElement??void 0);function Sn(e){if(Nt(e))return;let t=C();bn(t??void 0)||t.blur?.()}function Cn(e){return[...hn].some(t=>{let n=t.getRootNode().host;for(;n&&n!==e;)n=n.getRootNode().host;return!!n})}function wn(e,t){let n=yn(e),r=e.composedPath()[0];(n||!Cn(r))&&(vn({kind:t,app:n,onBody:bn(r)}),n&&t===`press`&&Sn(n))}var Tn=e=>wn(e,`press`),En=e=>wn(e,`focus`),Dn=e=>{let t=e.currentTarget;vn({kind:`press`,app:t,onBody:!1}),Sn(t)},On=e=>vn({kind:`focus`,app:e.currentTarget,onBody:!1}),kn=e=>{let t=e.currentTarget,n=e.relatedTarget??void 0;bn(n)||hn.has(n)||_n.has(n)||n.getRootNode().addEventListener(`focusin`,()=>{mn.active===t&&!Nt(t)&&vn({kind:`focus`,app:void 0,onBody:!1})},{capture:!0,once:!0})};function An(e){hn.size===0&&(window.addEventListener(`pointerdown`,Tn,!0),window.addEventListener(`focusin`,En,!0)),hn.add(e),e.addEventListener(`pointerdown`,Dn,!0),e.addEventListener(`focusin`,On,!0),e.addEventListener(`focusout`,kn,!0),vn({kind:`connect`,app:e,onBody:xn()})}function jn(e){e.removeEventListener(`pointerdown`,Dn,!0),e.removeEventListener(`focusin`,On,!0),e.removeEventListener(`focusout`,kn,!0),hn.delete(e),hn.size===0&&(window.removeEventListener(`pointerdown`,Tn,!0),window.removeEventListener(`focusin`,En,!0)),vn({kind:`disconnect`,app:e})}function Mn(){return mn.active?.isConnected?mn.active:void 0}function w(e){let t=S(e);return!!t&&t===mn.active}function Nn(e,t){let n=S(t);n&&_n.set(e,n)}function Pn(e){return gn.add(e),()=>gn.delete(e)}var Fn=new Set([`Shift`,`Control`,`Meta`]);function In(e){return ft(e)||e===`F10`}function Ln(e){if(zn(e))return{state:`waiting`,takes:!0};let{key:t,code:n}=e;return Rn.has(t)||n===`Space`?{state:`off`,takes:!0,opensMenu:!0}:t===`Escape`||t===`Tab`?{state:`off`,takes:!0}:{state:`off`,takes:t.length===1}}var Rn=new Set([`ArrowDown`,`ArrowUp`,`Enter`]);function zn({key:e,ctrlKey:t,shiftKey:n}){return e===`ContextMenu`||e===`F1`&&(!!n||!!t)||e===`Tab`&&!!t}function Bn({key:e,ctrlKey:t,shiftKey:n}){return e===`Alt`&&!!t||e===`F10`&&!!n}function Vn(e,t){return In(t.key)?t.repeat?{state:e,takes:t.key===`F10`}:e===`waiting`?{state:`off`,takes:!0}:Bn(t)?{state:`off`,takes:!1}:{state:`armed`,takes:t.key===`F10`}:t.key===`Control`&&e===`armed`?{state:`off`,takes:!1}:Fn.has(t.key)?{state:e,takes:!1}:e===`waiting`?Ln(t):{state:`off`,takes:!1}}function Hn(e,{key:t},n=!1){return e!==`armed`||Fn.has(t)?e:In(t)&&!n?`waiting`:`off`}var Un=new WeakSet;function Wn(e){return!!e&&Un.has(e)}var Gn=new WeakMap;function Kn(e){e&&Gn.get(e)?.waitAsAfterAlt()}var qn=[`pointerdown`,`pointerup`,`contextmenu`];function Jn(e){return e.type===`contextmenu`||e.button!==0}var Yn=class{constructor(e,t){this.host=e,this.options=t,this.keyDownListener=e=>this.onKeyDown(e),this.keyUpListener=e=>this.onKeyUp(e),this.focusListener=()=>this.showDefaultButton(),this.pointerListener=e=>{this.altTap===`waiting`&&Jn(e)?(e.preventDefault(),e.stopPropagation()):e.type===`pointerdown`&&(this.setAltTap(`off`),e.composedPath()[0]===this.host&&this.host.shadowRoot?.activeElement&&e.preventDefault())},this.windowBlurListener=()=>{this.setAltTap(`off`)},this.altTap=`off`,this.blurListener=e=>this.showDefaultButton(e.relatedTarget),this.messages=0,this.afterMessages=[],this.actions={...this.options,afterPress:e=>this.afterPress(e)},e.addController(this)}get showsMessage(){return this.messages>0}async showMessage(e){this.messages++,this.showDefaultButton();try{return await e()}finally{this.messages--,this.showDefaultButton(),this.showsMessage||this.afterMessages.splice(0).forEach(e=>this.afterPress(e))}}hostConnected(){window.addEventListener(`keydown`,this.keyDownListener,!0),this.options.waitsAfterAlt!==!1&&(Gn.set(this.host,this),window.addEventListener(`keyup`,this.keyUpListener,!0),window.addEventListener(`blur`,this.windowBlurListener),qn.forEach(e=>this.host.addEventListener(e,this.pointerListener,!0))),this.host.renderRoot.addEventListener(`focusin`,this.focusListener),this.host.renderRoot.addEventListener(`focusout`,this.blurListener),this.stopFollowingActivity=Pn(()=>{w(this.host)||this.setAltTap(`off`)}),this.showDefaultButton()}hostDisconnected(){this.afterMessages=[],this.setAltTap(`off`),Gn.delete(this.host),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),window.removeEventListener(`blur`,this.windowBlurListener),qn.forEach(e=>this.host.removeEventListener(e,this.pointerListener,!0)),this.host.renderRoot.removeEventListener(`focusin`,this.focusListener),this.host.renderRoot.removeEventListener(`focusout`,this.blurListener),this.stopFollowingActivity?.()}hostUpdated(){this.showDefaultButton()}showDefaultButton(e){let t=this.host.shadowRoot;t&&(this.showsMessage?lt(t):ct(t,e))}afterPress(e){this.host.isConnected&&(this.showsMessage?this.afterMessages.push(e):e())}onKeyDown(e){!w(this.host)||this.showsMessage||this.takesAltTapKey(e)||yt(e,this.host.shadowRoot,this.actions)||this.options.onOtherKey?.(e)}takesAltTapKey(e){if(this.options.waitsAfterAlt===!1)return!1;let t=Vn(this.altTap,e);return this.setAltTap(t.state),t.takes&&(e.preventDefault(),e.stopImmediatePropagation()),t.opensMenu&&this.options.titleMenu?.open(),t.takes}onKeyUp(e){this.showsMessage||this.setAltTap(Hn(this.altTap,e,this.options.titleMenu?.isOpen()))}waitAsAfterAlt(){this.setAltTap(`waiting`)}setAltTap(e){this.altTap=e,e===`waiting`?Un.add(this.host):Un.delete(this.host)}};function Xn({x:e,y:t},n){return{x:(e-n.origin.x)/n.scale,y:(t-n.origin.y)/n.scale}}function Zn({x:e,y:t},n){return{x:n.origin.x+e*n.scale,y:n.origin.y+t*n.scale}}function Qn(e,t){return{...Xn(e,t),width:e.width/t.scale,height:e.height/t.scale}}var $n=100;function er(e){let t=e.shadowRoot;if(!t)return;let n=e.ownerDocument.createElement(`div`);Object.assign(n.style,{position:`absolute`,left:`0`,top:`0`,width:`${$n}px`,height:`0`,visibility:`hidden`}),t.appendChild(n);let{left:r,top:i,width:a}=n.getBoundingClientRect();return n.remove(),{origin:{x:r,y:i},scale:a/$n||1}}function tr(){return{width:globalThis.innerWidth,height:globalThis.innerHeight}}function nr(e){if(!e||e.getClientRects().length===0||getComputedStyle(e).position===`static`)return;let{left:t,top:n,width:r,height:i}=e.getBoundingClientRect();return{x:t,y:n,width:r,height:i}}function rr(e){return!!nr(S(e))}function ir(e,t=tr()){let n=S(e),r=nr(n);return!n||!r?{x:0,y:0,...t}:Bt(sr(r,cr(n))??r,t)}var ar={origin:{x:0,y:0},scale:1};function or(e,t=tr()){let n=S(e),r=(n&&er(n))??ar;return Qn(nr(n)??{x:0,y:0,...t},r)}function sr(e,t){let n=e.x,r=e.y,i=e.x+e.width,a=e.y+e.height;for(let e of t)n=Math.max(n,e.x),r=Math.max(r,e.y),i=Math.min(i,e.x+e.width),a=Math.min(a,e.y+e.height);return i>n&&a>r?{x:n,y:r,width:i-n,height:a-r}:void 0}function cr(e){let t=[],n=lr(e),r=e.ownerDocument.documentElement;for(;n&&n!==r;){let{overflowX:e,overflowY:r}=getComputedStyle(n);if(e!==`visible`||r!==`visible`){let e=n.getBoundingClientRect();t.push({x:e.left+n.clientLeft,y:e.top+n.clientTop,width:n.clientWidth,height:n.clientHeight})}n=lr(n)}return t}function lr(e){return e.assignedSlot??e.parentElement??(e.getRootNode().host||null)}var ur=`paint-area-resize`;function dr(e,t){let n=e.getRootNode();return n.addEventListener(ur,t),()=>n.removeEventListener(ur,t)}var fr={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},pr=e=>(...t)=>({_$litDirective$:e,values:t}),mr=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};function hr(e,t){for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}var T=pr(class extends mr{constructor(e){if(super(e),e.type!==fr.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;hr(r,t)}return je}}),gr=2;function _r({x:e,y:t,width:n,height:r},i){let a=e*i-gr,o=t*i-gr,s=(e+n)*i-1+gr,c=(t+r)*i-1+gr,l=a+Math.ceil((s-a+1)/2),u=o+Math.ceil((c-o+1)/2);return{left:a,top:o,right:s,bottom:c,middle:{x:l,y:u},patternOffset:{x:Sr(a,8),y:Sr(o-1,8)},handles:[{x:a,y:o},{x:l,y:o},{x:s,y:o},{x:a,y:u},{x:s,y:u},{x:a,y:c},{x:l,y:c},{x:s,y:c}]}}function vr({horizontal:e,vertical:t}){return e===`middle`&&t===`middle`}function yr({left:e,top:t,right:n,bottom:r,middle:i},a){let o=Math.floor(a.x),s=Math.floor(a.y);if(o<e-1||o>n+1||s<t-1||s>r+1)return;let c=xr(o,e,i.x,n),l=xr(s,t,i.y,r);return c===void 0||l===void 0?{horizontal:`middle`,vertical:`middle`}:{horizontal:[`left`,`middle`,`right`][c],vertical:[`top`,`middle`,`bottom`][l]}}function br(e){let{horizontal:t,vertical:n}=e;return vr(e)?`move`:n===`middle`?`ew-resize`:t===`middle`?`ns-resize`:t===`left`==(n===`top`)?`nwse-resize`:`nesw-resize`}function xr(e,t,n,r){return e===t||e===t+1?0:Math.abs(e-r)<=1?2:Math.abs(e-n)<=1?1:void 0}function Sr(e,t){return(e%t+t)%t}function Cr({x:e,y:t},n){let r=n.x??0,i=n.y??0;return{x:Math.min(Math.max(e,r),r+n.width-1),y:Math.min(Math.max(t,i),i+n.height-1)}}var wr={command:`move`,caption:`Move`,mnemonic:`M`},Tr={command:`size`,caption:`Size`,mnemonic:`S`},Er={command:`close`,caption:`Close`,mnemonic:`C`,shortcut:`Alt+F4`,isDefault:!0};function Dr(e,t){return[wr,...e?[Tr]:[],...t?[Er]:[]]}function Or({x:e,y:t,height:n}){return{x:e,y:t+n}}function kr({code:e,altKey:t,ctrlKey:n,metaKey:r}){return e===`Space`&&t&&!n&&!r}function Ar(e,t){return e===`key`&&t===`Escape`}var jr=new Set([`Enter`,`ArrowDown`,`ArrowUp`]),Mr=new Set([`Shift`,`Control`]);function Nr(e){return jr.has(e)?`reopen`:Mr.has(e)?`wait`:`end`}var Pr={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}};function Fr(e){return{hold:e,following:!1}}function Ir(e,t,n){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`){let{point:r}=t,i=e.pointer;if(!e.following||!i)return{state:{...e,pointer:r}};let a=Cr({x:e.hold.x+r.x-i.x,y:e.hold.y+r.y-i.y},n);return{state:{...e,hold:a,pointer:r}}}let{key:r}=t;if(r===`Enter`||r===`Escape`)return{state:e,end:r===`Enter`?`keep`:`restore`};let i=Pr[r];if(!i)return{state:e};let a=Cr({x:e.hold.x+i.x*9,y:e.hold.y+i.y*9},n);return{state:{...e,hold:a,following:!0}}}function Lr(){return{handle:{horizontal:`middle`,vertical:`middle`},by:{x:0,y:0},mouseMoved:!1}}function Rr(e,t){if(t.type===`press`)return{state:e,end:`keep`};if(t.type===`move`)return{state:zr(e,t.point)};let{key:n}=t;if(n===`Enter`||n===`Escape`)return{state:e,end:n===`Enter`?`keep`:`restore`};let r=Pr[n];return r?{state:Br(e,r)}:{state:e}}function zr(e,t){let n=e.pointer,{horizontal:r,vertical:i}=e.handle,a=n&&r!==`middle`?t.x-n.x:0,o=n&&i!==`middle`?t.y-n.y:0;return{...e,by:{x:e.by.x+a,y:e.by.y+o},mouseMoved:!0,pointer:t}}function Br(e,t){let{handle:n,by:r}=e;return t.x?n.horizontal===`middle`?{...e,handle:{...n,horizontal:t.x<0?`left`:`right`}}:{...e,by:{...r,x:r.x+t.x*9}}:n.vertical===`middle`?{...e,handle:{...n,vertical:t.y<0?`top`:`bottom`}}:{...e,by:{...r,y:r.y+t.y*9}}}function Vr({following:e}){return e?`default`:`move`}function Hr({handle:e,mouseMoved:t}){return e.horizontal!==`middle`||e.vertical!==`middle`?br(e):t?`move`:`default`}var Ur={toolBox:[`left`,`right`],colorBox:[`bottom`,`top`]};function Wr(e){return`${e}Place`}var Gr={toolBox:{docked:!0,side:`left`,offset:0},colorBox:{docked:!0,side:`bottom`,offset:0}};function Kr(e){return Ur.toolBox.includes(e)?`toolBox`:`colorBox`}var qr={toolBox:{width:59,height:271},colorBox:{width:257,height:49}},Jr={left:3,top:19,right:3,bottom:3};function Yr(e){return e===`left`||e===`right`}function Xr(e,t,n){let r=Yr(e)?{x:0,y:n}:{x:n,y:0};return{x:t.x-1+r.x,y:t.y+1+r.y,...qr[Kr(e)]}}function Zr({x:e,y:t,width:n,height:r}){return{x:e-Jr.left,y:t-Jr.top,width:n+Jr.left+Jr.right,height:r+Jr.top+Jr.bottom}}function Qr(e,{x:t,y:n}){return e===`toolBox`?t>=1&&t<=56&&n>=1&&n<=271:t>=1&&t<=257&&n>=2&&n<=47}var $r={toolBox:1,colorBox:0};function ei({bar:e,docks:t,place:n,pointer:r},i,a){let o={x:i.x-r.x,y:i.y-r.y},s,c,l=Ur[e];if(n.docked){let r=Xr(n.side,t[n.side].corner,n.offset);s={...r,x:r.x+o.x,y:r.y+o.y},c=Zr(s);let i={...r,y:r.y-$r[e]};if(!a&&ci(s,i))return{box:s,docks:!0,side:n.side};l=l.filter(e=>e!==n.side)}else c={...Zr({x:0,y:0,...qr[e]}),x:n.x+o.x,y:n.y+o.y},s={x:Math.min(c.x+Jr.left,i.x+1),y:Math.min(c.y+Jr.top,i.y+1),...qr[e]};let u=l.find(e=>ti(e,s,t[e]));return!a&&u?{box:s,docks:!0,side:u}:{box:c,docks:!1}}function ti(e,t,{corner:n,room:r}){let i=Xr(e,n,0),a=t.y-i.y<r;if(e===`left`)return t.x<=i.x+2&&a;if(e===`right`)return t.x>=i.x-1&&t.x<=i.x+i.width&&a;if(e===`top`)return t.y<=i.y;let o=i.y+i.height-1;return t.y<=o+3&&t.y+t.height-1>=o+1}function ni(e,t){if(!t.docks)return{docked:!1,x:t.box.x,y:t.box.y};let{box:n,side:r}=t,i=Xr(r,e[r].corner,0);return{docked:!0,side:r,offset:ri(r,Yr(r)?n.y-i.y:n.x-i.x,e[r].room)}}function ri(e,t,n){let r=qr[Kr(e)],i=Yr(e)?r.height:r.width;return Math.max(0,Math.min(t,n-i))}var ii={top:4,bottom:18},ai={left:19,right:7},oi=8;function si({x:e,y:t,width:n,height:r},i){let a=i.x??0,o=i.y??0,s=a+i.width-1-(n-ai.right),c=o+i.height-1-ii.bottom;return{x:Math.max(a+oi-(n-ai.left),Math.min(e,s)),y:Math.max(o-ii.top,Math.min(t,c)),width:n,height:r}}function ci(e,t){return e.x<t.x+t.width&&t.x<e.x+e.width&&e.y<t.y+t.height&&t.y<e.y+e.height}function li(e,t,n,r){if(t.docked)return{...t,offset:ri(t.side,t.offset,n)};let{x:i,y:a}=si({...Zr({x:0,y:0,...qr[e]}),x:t.x,y:t.y},r);return{docked:!1,x:i,y:a}}function ui({element:e}){return e?.scrollPosition??{x:0,y:0}}function di(e){let{element:t,magnifierSize:n}=e;if(t?.scrollOffset)return t.scrollOffset;let{x:r,y:i}=ui(e);return{x:r*n,y:i*n}}function fi(e){let{canvas:t,element:n}=e,r={width:t?.width??0,height:t?.height??0},i=n?.viewSize;if(!i)return{x:0,y:0,...r};let a=ui(e),[o,s]=pi(a.x,i.width,r.width),[c,l]=pi(a.y,i.height,r.height);return{x:o,y:c,width:s,height:l}}function pi(e,t,n){let r=Math.max(0,e-3),i=Math.min(n,e+t-3);return[r,Math.max(0,i-r)]}var mi={width:120,height:120},hi={width:64,height:64},gi=4,_i=19,vi={x:9,y:9};function yi({width:e,height:t}){return{width:e-12,height:t-12-16}}function bi(e,t,n){let[r,i,a]=xi(e.x,t.width,n.width),[o,s,c]=xi(e.y,t.height,n.height);return{source:{x:r,y:o,width:a,height:c},target:{x:i,y:s}}}function xi(e,t,n){let r=t<=n?0:Si(e,t,n),i=Math.max(0,r),a=i-r;return[i,a,Math.min(t-i,n-a)]}function Si(e,t,n){return Math.min(e>0?e:-3,t-n)}function Ci(e,t,n){return e?wi(e,n):{x:t.x+vi.x,y:t.y+vi.y,...mi}}function wi(e,t){return si(e,t)}function Ti(e,t){return t?.shown.x===e.x&&t.shown.y===e.y?{...t.own}:{...e}}function Ei(e,t){let n=Math.floor(e.x),r=Math.floor(e.y);if(n<0||r<0||n>=t.width||r>=t.height)return;let[i,a]=[n<gi,n>=t.width-gi],[o,s]=[r<gi,r>=t.height-gi];if(!i&&!a&&!o&&!s)return;let c=e=>e?gi:_i,l=(e,t,n)=>ki(e,t,c(n));return{horizontal:Di[l(n,t.width,i||a)],vertical:Oi[l(r,t.height,o||s)]}}var Di={start:`left`,middle:`middle`,end:`right`},Oi={start:`top`,middle:`middle`,end:`bottom`};function ki(e,t,n){return e<n?`start`:e>=t-n?`end`:`middle`}function Ai(e,{horizontal:t,vertical:n},r){let[i,a]=ji(e.x,e.width,t,r.x,hi.width),[o,s]=ji(e.y,e.height,n,r.y,hi.height);return{x:i,y:o,width:a,height:s}}function ji(e,t,n,r,i){if(n===`left`||n===`top`){let n=Math.max(i,t-r);return[e+t-n,n]}return n===`right`||n===`bottom`?[e,Math.max(i,t+r)]:[e,t]}var{I:Mi}=Ge,Ni=e=>e.strings===void 0,Pi={},Fi=(e,t=Pi)=>e._$AH=t,Ii=pr(class extends mr{constructor(){super(...arguments),this.key=g}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(Fi(e),this.key=t),n}});function Li(e,t){return e===0&&!t}var Ri,zi=new Set;function Bi(){return Ri}function Vi(e,t){let n=t?e:void 0;(t||Ri===e)&&n!==Ri&&(Ri=n,Hi())}function Hi(){zi.forEach(e=>e())}function Ui(e){return zi.add(e),()=>zi.delete(e)}var Wi=new Set;function E(e){let t=e===void 0?void 0:S(e);return[...Wi].some(n=>n.isConnected&&(e===void 0||S(n)===t))}function Gi(e,t,n={}){let r=S(e)?.shadowRoot;return r?new Promise(e=>{let i=document.createElement(t);Object.entries(n).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,t=>{Wi.delete(i),i.remove(),Hi(),e(t.detail)}),r.appendChild(i),Wi.add(i),Hi()}):Promise.resolve(void 0)}function Ki(e,t,n=null,r=``,i=`ok`,a){return Gi(e,`paint-dialog-message-box`,{prompt:t,icon:n,title:r,layout:i,...a?{over:a}:{}})}function qi(e,t){return Ki(e,t,`warning`,`Paint`,`ok`,e.shadowRoot?.querySelector(`paint-window`)??void 0)}var Ji=16384,Yi=67108864;function Xi(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function Zi(e){await Ki(e,`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}var Qi=`paint.canvasSize`;function $i(e,t=D()){try{let e=JSON.parse(t?.getItem(`paint.canvasSize`)??``);if(na(e)&&Xi(e.width,e.height))return{width:e.width,height:e.height}}catch{}return e}function ea(e=D()){let{width:t,height:n}=globalThis.screen;return $i({width:t,height:n},e)}function ta({width:e,height:t},n=D()){try{n?.setItem(Qi,JSON.stringify({width:e,height:t}))}catch{}}function D(){try{return globalThis.localStorage??null}catch{return null}}function na(e){return typeof e==`object`&&!!e&&`width`in e&&`height`in e&&typeof e.width==`number`&&typeof e.height==`number`}var ra=`paint.showThumbnail`;function ia({magnifierSize:e,view:t}){return t.thumbnail&&e!==1}function aa(e,t,n=D()){e.view.thumbnail=t;try{n?.setItem(ra,JSON.stringify(t))}catch{}}function oa(e=D()){try{return e?.getItem(ra)===`true`}catch{return!1}}function sa(e,t,n=D()){e.magnifierSize===1&&t!==1&&e.view.thumbnail&&aa(e,!1,n)}var ca=`paint.bars`,la=[`toolBox`,`colorBox`];function ua(e=D()){let t={};try{let n=JSON.parse(e?.getItem(`paint.bars`)??``);typeof n==`object`&&n&&(t=n)}catch{}let n={toolBox:!0,colorBox:!0,toolBoxPlace:Gr.toolBox,colorBoxPlace:Gr.colorBox};for(let e of la){let r=t[e],i=pa(e,t[Wr(e)]);typeof r==`boolean`&&i&&(n[e]=r,n[Wr(e)]=i)}return n}function da({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r},i=D()){try{i?.setItem(ca,JSON.stringify({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r}))}catch{}}function fa(e,t,n,r=D()){e.view[t]=n,da(e.view,r)}function pa(e,t){if(typeof t!=`object`||!t)return;let{docked:n,side:r,offset:i,x:a,y:o}=t,s=Ur[e].find(e=>e===r);if(n===!0&&s&&ma(i)&&i>=0)return{docked:n,side:s,offset:i};if(n===!1&&ma(a)&&ma(o))return{docked:n,x:a,y:o}}function ma(e){return Number.isInteger(e)}function O(e){return e.element?.drawingContext??e}var ha=2,ga=10,_a=55;function va(e){let t=Math.max(ha,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}var ya=class{onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),_a)}spray(e){let{airbrushSize:t,context:n}=O(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=va(t);for(let t=0;t<ga;t++){let t=i[Math.floor(Math.random()*i.length)];n.fillRect(e+t.x,r+t.y,1,1)}}}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.currentPosition={x:e,y:t},this.spray(n))}onPointerUp(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}onCancel(){return this.onPointerUp(),!1}};function k(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var ba=class{onPointerDown(e,t,n){this.onPointerMove(e,t,n)}onPointerMove(e,t,n){n.context&&(n.previewColor=this.pickColor(e,t,n.context),k(n.element))}onPointerUp(e,t,n,r){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n.context),n.previousEditingTool&&(n.tool=n.previousEditingTool),k(n.element))}onCancel(e){return e.previewColor!==null&&(e.previewColor=null,k(e.element)),!1}pickColor(e,t,n){let[r,i,a]=n.getImageData(e,t,1,1).data;return`rgb(${r} ${i} ${a})`}},xa={primary:`#000000`,secondary:`#FFFFFF`},Sa=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`),Ca=`#FF8080.#FFFF80.#80FF80.#00FF80.#80FFFF.#0080FF.#FF80C0.#FF80FF.#FF0000.#FFFF00.#80FF00.#00FF40.#00FFFF.#0080C0.#8080C0.#FF00FF.#804040.#FF8040.#00FF00.#008080.#004080.#8080FF.#800040.#FF0080.#800000.#FF8000.#008000.#008040.#0000FF.#0000A0.#800080.#8000FF.#400000.#804000.#004000.#004040.#000080.#000040.#400040.#400080.#000000.#808000.#808040.#808080.#408080.#C0C0C0.#400040.#FFFFFF`.split(`.`),wa=Array.from({length:16},()=>`#FFFFFF`);function Ta(e){return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)}}var Ea=/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;function Da(e){if(e.startsWith(`#`))return Ta(e);let t=Ea.exec(e);if(!t)throw Error(`Unknown color format.`);return{r:Number(t[1]),g:Number(t[2]),b:Number(t[3])}}var Oa=`#000000.#090909.#121212.#1B1B1B.#252525.#2E2E2E.#373737.#3F3F3F.#494949.#525252.#5C5C5C.#656565.#6E6E6E.#777777.#FFFFFF.#FAFAFA.#F2F2F2.#D4D4D4.#C9C9C9.#BFBFBF.#B6B6B6.#9F9F9F.#808080.#ADADAD.#A4A4A4.#9B9B9B.#929292.#898989`.split(`.`),ka=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]],Aa={16:[`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`],48:[`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`]};function ja(e){return Math.floor((Pa(e)+1)/4)}function Ma(e,t,n){let r=Na(t),i=Na(n),a=Aa[e];return a?a[i][r]===`#`:ka[i][r]>=e}function Na(e){return(e%8+8)%8}function Pa({r:e,g:t,b:n}){return(30*e+59*t+11*n)/100}function Fa({r:e,g:t,b:n}){return e+2*t+n>=508}function Ia(e){for(let t=0;t<e.length;t+=4){let n=Fa({r:e[t],g:e[t+1],b:e[t+2]})?255:0;e[t]=e[t+1]=e[t+2]=n}}function La(e,t,{blackAndWhite:n}){if(!n||t!==1)return e;let r=za(e);return r?Pa(r)<=128?`#000000`:`#FFFFFF`:e}var Ra=/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;function za(e){let t=Ra.exec(e);if(t){let[e,n,r]=t.slice(1).map(e=>Number.parseInt(e,16));return{r:e,g:n,b:r}}let n=Ea.exec(e);if(n){let[e,t,r]=n.slice(1).map(Number);return{r:e,g:t,b:r}}}function Ba(e){let t=za(e);return t?Fa(t)?`#FFFFFF`:`#000000`:e}function Va(e){return Oa.map((t,n)=>{let r=e[n]??Sa[n];return Ha(r,Sa[n])?t:r})}function Ha(e,t){let n=za(e),r=za(t);return!!n&&!!r&&n.r===r.r&&n.g===r.g&&n.b===r.b}function Ua(e,{blackAndWhite:t}){let n=za(e)??{r:0,g:0,b:0};if(!t)return()=>n;let r=ja(n);return(e,t)=>Ma(r,e,t)?Wa:Ga}var Wa={r:0,g:0,b:0},Ga={r:255,g:255,b:255};function Ka(e,t,n){let r=t-1,i=``;for(let a=n;a<t;a++)for(let o=n;o<t;o++)(o===0||a===0||o===r||a===r||Ma(e,o,a))&&(i+=`M${o-n} ${a-n}h1v1h-1z`);return{path:i,size:t-n}}function qa(e,t,{r:n,g:r,b:i}){for(let a=0;a<e.length;a+=4)e[a+3]>=128&&t.set([n,r,i,255],a)}function A(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function Ja(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r)),a=Math.max(Math.abs(n),Math.abs(r));if((i+a)*(i+a)<2*a*a)return Math.abs(n)>Math.abs(r)?{x:t.x,y:e.y}:{x:e.x,y:t.y};let o=Math.floor((i+a)/2);return{x:e.x+Math.sign(n)*o,y:e.y+Math.sign(r)*o}}function Ya(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r));return{x:e.x+Math.sign(n)*i,y:e.y+Math.sign(r)*i}}function Xa(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),Za($a(t.x-e.x,r),$a(t.y-e.y,r),n)}function Za(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function Qa(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function $a(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function eo(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+to(a*e,s)}:{x:n.x+o*to(i*e,s),y:n.y+e});return c}function to(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}function no(e,t=`nonzero`){let n=new Map;return e.forEach((t,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-t.y);ro(t,i).forEach((e,r)=>{let o=Math.min(t.y,i.y)+r,s=n.get(o)??[];s.push({x:e,direction:a}),n.set(o,s)})}),[...n].flatMap(([e,n])=>{let r=[...n].sort((e,t)=>e.x-t.x),i=0;return r.flatMap(({x:n,direction:a},o)=>{i+=a;let s=(o+1<r.length?r[o+1].x:n)-n;return(t===`evenodd`?i%2!=0:i!==0)&&s>0?[{x:n,y:e,width:s,height:1}]:[]})})}function ro(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})}var io=5,ao=16,oo=[11.25,33.75,56.25,78.75],so=[7,8],co=[11,12];function lo(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:no(fo(i,uo(t)))}function uo(e){if(e<=io){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(ao/4).fill(e))}let t=oo.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:so.includes(n)?e-r:e,y:co.includes(n)?t-r:t}))}function fo(e,t){if(e.length===1)return t.map(t=>po(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:ho(i,a)}}),r=(e,n,r)=>r.map(r=>po(e,t[(n+r+ao)%ao])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+ao)%ao,ee=f?mo(p-1):mo(p&&ao-p-1).map(e=>-e);return[...u,...r(a,c+e,ee)]}),a=n[0],o=n[n.length-1],s=ao/2,c=mo(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}function po(e,t){return{x:e.x+t.x,y:e.y+t.y}}function mo(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function ho(e,t){if(t<0||t===0&&e<0)return(ho(-e,-t)+ao/2)%ao;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}var go=2;function _o(e,t){return yo(e,t,!0)}function vo(e,t){return yo(e,t,!1)}function yo(e,t,n){if(t>1)return lo(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>eo(r[t],e).map(e=>({...e,width:1,height:1})))}function bo(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=So(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function xo(e){return[...bo(e),..._o(e,go)]}function So(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}function Co(e,t){return e?t?`leave-on-screen`:`close-first`:`nothing`}function wo(e){return O(e).element?.isPointerOverPicture??!1}var To=class{constructor(){this.isOver=!1,this.isOverBeforeMenu=!1,this.isMenuBarActive=!1}get isOverPicture(){return this.isMenuBarActive?this.isOverBeforeMenu:this.isOver}move(e){this.isOver=e}setMenuBarActive(e){e&&!this.isMenuBarActive&&(this.isOverBeforeMenu=this.isOver),this.isMenuBarActive=e}},Eo=500,Do=2,Oo=2,ko=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1,this.hasWiped=!1}onPointerDown(e,t,n,r,i={x:e*n.magnifierSize,y:t*n.magnifierSize}){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=Eo&&Ao(a.screenPosition,this.lastPress.screenPosition,Do);this.lastPress=a;let s=this.hasWiped;this.hasWiped=!1,this.hasDrawnOnPress=n.history?.wipeLeftPixels()??!1,this.hasDrawnOnPress?this.hasWiped=!0:s&&o||(this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}],this.color=r),this.isSettingCorner=!0,this.drawPreview(n,this.getCorner(e,t,n))))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,this.getCorner(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingCorner)return this.hasDrawnOnPress;this.isSettingCorner=!1;let r=this.getCorner(e,t,n);this.corners.push(r);let i=Oo*n.lineWidth;return Ao(r,this.corners[0],i)?this.corners.length>2?this.close(n):(this.end(n),!1):(this.drawPreview(n),!1)}isOpen(){return this.corners.length>0}onFinish(e){return this.close(e)}onUndo(e){if(!this.isOpen())return!1;let t=Co(e.history?.canUndo()??!1,wo(e));return t===`nothing`?!0:t===`leave-on-screen`?(this.leaveOnScreen(e),!1):!this.close(e)||(e.history?.commit(),!1)}onRepeat(e){if(!this.isOpen())return!1;let t=Co(e.history?.canRedo()??!1,wo(e));return t===`leave-on-screen`&&this.leaveOnScreen(e),t!==`close-first`}onCancel(e){return this.end(e).length>0}getCorner(e,t,{shiftKey:n}){let r={x:e,y:t},i=this.corners[this.corners.length-1];return n&&i?Ja(i,r):r}drawPreview(e,t){let{previewContext:n,canvas:r,element:i,lineWidth:a}=e;if(!n||!r||!this.color)return;let o=t?[...this.corners,t]:this.corners,s=o.map(({x:e})=>e),c=o.map(({y:e})=>e);Za(Math.max(...s)-Math.min(...s)+2*a,Math.max(...c)-Math.min(...c)+2*a,i),A(n),n.fillStyle=La(this.color.stroke.value,a,e),Mo(n,jo(o,a))}end(e){let t=this.forget(e);return A(e.previewContext),t}leaveOnScreen(e){let{color:t}=this,n=this.end(e),{history:r,lineWidth:i}=e;if(!t||!r)return;let a=La(t.stroke.value,i,e),o=jo(n,i);r.leavePixels(o,a)}forget({element:e}){let{corners:t}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isSettingCorner=!1,t.length>0&&(Qa(e),k(e)),t}close(e){let{color:t}=this,n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:a.stroke?(a.fill&&(r.fillStyle=t.fill.value,Mo(r,bo(n))),r.fillStyle=La(t.stroke.value,o,e),Mo(r,_o(n,o)),!0):(r.fillStyle=t.fill.value,Mo(r,xo(n)),!0)}};function Ao(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function jo(e,t){let n=e.at(-1);if(t!==1||!n)return vo(e,t);let r=vo(e.slice(-2),t).filter(({x:e,y:t})=>e!==n.x||t!==n.y);return[...vo(e.slice(0,-1),t),...r]}function Mo(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var No=2;function Po(e,t,n,r=1/0){if(n>1)return Lo(e,t,n,r).map(({outline:e})=>e);let i=Wo(e,t,r);return i.map((e,t)=>{let n=Go(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function Fo(e,t,n,r=1/0){if(n>1)return Lo(e,t,n,r).map(({interior:e})=>e);let i=Wo(e,t,r);return i.map((e,t)=>{let n=Go(i,t);return n?[n]:[]})}function Io(e,t,n=1/0){return Lo(e,t,No,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function Lo(e,t,n,r){let i=zo(e-2*n,t-2*n,r-2*n);return Bo(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(Ro),interior:[{left:a,right:Math.min(e.right,o)}].filter(Ro)}})}function Ro({left:e,right:t}){return e<=t}function zo(e,t,n){return n>0?Bo(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}function Bo(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=Ko(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=Ho(s,c):c&&(d=Uo(s));let f=Vo(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function Vo(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}function Ho(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}function Uo(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}function Wo(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=Ko(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function Go(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function Ko(e,t){let n=e>t,r=qo(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function qo(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&Jo(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=Jo(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}function Jo(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var Yo=10;function Xo(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=Qo(n);return[...Zo(a,r),...Zo(ts(i.x-r.x,i.y-r.y,n),r),...Zo(a,i)]}function Zo(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function Qo(e){let t=e>>1;return $o(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}function $o(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):Po(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function es(e){return $o(e+1)}function ts(e,t,n){if(e===0&&t===0)return[];let r=ns(e,t,n),i=n>>1;return Zo(Math.abs(e)>t?os(e,t,n,r):is(e,t,r),{x:-i,y:-i})}function ns(e,t,n){let r=es(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*rs({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}function rs(e,t,n){let r=Math.floor(Yo*e.y*Math.abs(t)/n);return Yo*e.x-Math.sign(t)*r}function is(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>as(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function as(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function os(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):ss(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}function ss(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function cs(e,t,n){return n>1?Xo(e,t,n):eo(e,t).map(e=>({...e,width:1,height:1}))}function ls(e,t){for(let n of e)t.fillRect(n.x,n.y,n.width,n.height)}function us(e,t,n,r){ls(cs(e,t,n),r)}function ds(e,t){let n=t.x-e.x,r=t.y-e.y;return r===0?`horizontal`:n===0?`vertical`:n>0==r>0?`falling`:`rising`}function fs(e,t,n){let r=n.x-t.x,i=n.y-t.y,a=Math.min(Math.abs(r),Math.abs(i));switch(e){case`horizontal`:return{x:n.x,y:t.y};case`vertical`:return{x:t.x,y:n.y};case`falling`:return r<0&&i<0?{x:t.x-a,y:t.y-a}:{x:t.x+a,y:t.y+a};case`rising`:return r<0&&i>0?{x:t.x-a,y:t.y+a}:{x:t.x+a,y:t.y-a}}}var ps=class{constructor(){this.isLockedByShift=!1,this.from={x:0,y:0},this.to={x:0,y:0},this.pointer={x:0,y:0}}onPointerDown(e,t,n,r){this.color=r,this.from=this.to=this.pointer={x:e,y:t},this.lock=void 0,this.draw(n)}onPointerMove(e,t,n){e!==this.pointer.x||t!==this.pointer.y?(this.pointer={x:e,y:t},this.from=this.to,this.to=this.getTarget(this.pointer,n)):n.shiftKey||(this.lock=void 0),this.draw(n)}paint(e,t,{context:n}){n&&(n.fillStyle=t.stroke.value,ls(e,n))}getTarget(e,{shiftKey:t}){return!this.isLockedByShift||!t?(this.lock=void 0,e):(this.lock??=ds(this.to,e),fs(this.lock,this.to,e))}draw(e){this.color&&this.paint(this.getStroke(this.from,this.to,e),this.color,e)}},ms=class extends ps{constructor(...e){super(...e),this.isLockedByShift=!0}getStroke(e,t,{pencilSize:n}){return cs(e,t,n)}paint(e,{stroke:t},n){let{context:r,pencilSize:i}=n;r&&(r.fillStyle=La(t.value,i,n),ls(e,r))}};function hs({data:e,width:t,height:n},r,i,{r:a,g:o,b:s}){if(r<0||i<0||r>=t||i>=n)return;let c=new Uint32Array(e.buffer,e.byteOffset,t*n),[l]=new Uint32Array(new Uint8Array([a,o,s,255]).buffer),u=i*t+r,d=c[u];if(d===l)return;let f=[u];for(let e=f.pop();e!==void 0;e=f.pop()){if(c[e]!==d)continue;let n=e-e%t,r=n+t-1,i=e;for(;i>n&&c[i-1]===d;)i--;let a=e;for(;a<r&&c[a+1]===d;)a++;c.fill(l,i,a+1),n>0&&f.push(...gs(c,d,i-t,a-t)),r+1<c.length&&f.push(...gs(c,d,i+t,a+t))}}function gs(e,t,n,r){let i=[];for(let a=n;a<=r;a++)e[a]===t&&(a===n||e[a-1]!==t)&&i.push(a);return i}function _s({data:e,width:t,height:n},r,i,a){let o=new Uint8ClampedArray(e),s=4*(i*t+r),c={r:e[s]^1,g:e[s+1],b:e[s+2]};hs({data:o,width:t,height:n},r,i,c);for(let n=0;n<e.length;n+=4)if(o[n]!==e[n]){let r=n/4,{r:i,g:o,b:s}=a(r%t,Math.floor(r/t));e[n]=i,e[n+1]=o,e[n+2]=s}}var vs=class{onPointerDown(e,t,n,r){let{canvas:i,context:a,blackAndWhite:o}=n;if(i&&a){let s=a.getImageData(0,0,i.width,i.height);o?_s(s,e,t,Ua(r.stroke.value,n)):hs(s,e,t,Da(r.stroke.value)),a.putImageData(s,0,0)}}};function ys(e,t,{type:n,size:r}){if(n===`circle`||r===1)return cs(e,t,r);let i=bs(n,r);return no(xs([e,t].flatMap(({x:e,y:t})=>i.map(n=>({x:e+n.x,y:t+n.y})))))}function bs(e,t){let n=-(t>>1),r=n+t;switch(e){case`square`:return[{x:n,y:n},{x:r,y:n},{x:r,y:r},{x:n,y:r}];case`forward-diagonal`:return[{x:r-1,y:n},{x:r,y:n},{x:n,y:r},{x:n-1,y:r}];case`backward-diagonal`:return[{x:n,y:n},{x:n+1,y:n},{x:r+1,y:r},{x:r,y:r}];default:throw Error(`Unknown brush type.`)}}function xs(e){let t=[...e].sort((e,t)=>e.x-t.x||e.y-t.y);return[...Ss(t),...Ss([...t].reverse())]}function Ss(e){let t=[];for(let n of e){for(;t.length>=2&&!Cs(t[t.length-2],t[t.length-1],n);)t.pop();t.push(n)}return t.slice(0,-1)}function Cs(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)>0}var ws=class extends ps{onPointerHover(e,t,n,r){let{canvas:i,previewContext:a}=n;if(i&&a){A(a),a.fillStyle=r.stroke.value;let i={x:e,y:t};ls(this.getStroke(i,i,n),a)}}getStroke(e,t,{brush:n}){return ys(e,t,n)}},Ts=1/3;function Es(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?Ds([e,i,a,t]):[e,t];return r>1?lo(o,r):o.slice(1).flatMap((e,t)=>eo(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function Ds(e){if(Os(e))return[js(e[0]),js(e[3])];let[t,n]=ks(e);return[...Ds(t).slice(0,-1),...Ds(n)]}function Os([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*Ts}function ks([e,t,n,r]){let i=As(e,t),a=As(t,n),o=As(n,r),s=As(i,a),c=As(a,o),l=As(s,c);return[[e,i,s,l],[l,c,o,r]]}function As(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function js({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var Ms=3,Ns=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){n.history?.hideLeftPixels(),this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,this.getPoint(e,t,n))}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,this.getPoint(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;this.isSettingPoint=!1;let r=this.getPoint(e,t,n);if(this.points.push(r),this.points.length<Ms)return this.drawPreview(n,r),!1;let{start:i,points:a,color:o}=this;this.end(n,!0);let{context:s,lineWidth:c}=n;return!s||!i||!o?!1:(s.fillStyle=La(o.stroke.value,c,n),Ps(s,i,a,c),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}getPoint(e,t,{shiftKey:n}){let r={x:e,y:t};return n&&this.start&&this.points.length===0?Ja(this.start,r):r}drawPreview(e,t){let{previewContext:n,element:r,lineWidth:i}=e,{start:a,color:o}=this;n&&a&&o&&(Xa(a,t,r,!0),A(n),n.fillStyle=La(o.stroke.value,i,e),Ps(n,a,this.isSettingPoint?[...this.points,t]:this.points,i))}end(e,t=!1){t?e.history?.wipeLeftPixels():e.history?.showLeftPixels();let{previewContext:n,element:r}=e,i=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,A(n),i&&Qa(r)}};function Ps(e,t,[n,...r],i){for(let a of Es(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var Fs=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{element:n,history:r}){r?.wipeLeftPixels(),this.startPosition={x:e,y:t},Xa(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n,s=this.getEnd(e,t,n);i&&o&&this.draw(s,n,r,o),Xa(this.startPosition,s,a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n;if(i&&a){let i=this.getEnd(e,t,n);this.draw(i,n,r,a)}Qa(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?Ya(this.startPosition,r):r}draw({x:e,y:t},n,r,i){A(n.previewContext);let a={left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)};this.drawShape(a,n,r,i)}},Is=class extends Fs{drawShape({left:e,top:t,width:n,height:r},i,a,o){let{fillStyle:s,lineWidth:c}=i;if(!s.stroke){o.fillStyle=a.fill.value,o.fillRect(e,t,n,r);return}if(c===1&&n===1&&r===1)return;let l=n-2*c,u=r-2*c;if(o.fillStyle=La(a.stroke.value,c,i),l<=0||u<=0){o.fillRect(e,t,n,r);return}let d=e+c,f=t+c;o.fillRect(e,t,n,c),o.fillRect(e,f+u,n,c),o.fillRect(e,f,c,u),o.fillRect(d+l,f,c,u),s.fill&&(o.fillStyle=a.fill.value,o.fillRect(d,f,l,u))}},Ls=class extends Fs{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,t,n,r){let{width:i,height:a}=e,{fillStyle:o,lineWidth:s}=t;if(!o.stroke){let t=Io(i,a,this.cornerSize);this.drawRows(r,e,t,n.fill.value);return}if(o.fill){let t=Fo(i,a,s,this.cornerSize);this.drawRows(r,e,t,n.fill.value)}let c=Po(i,a,s,this.cornerSize);this.drawRows(r,e,c,La(n.stroke.value,s,t))}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},Rs=class extends Ls{constructor(...e){super(...e),this.cornerSize=18}},zs=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,n,r){n.history?.wipeLeftPixels();let{previewContext:i,context:a,element:o,lineWidth:s}=n;i&&a&&(this.startPosition={x:e,y:t},i.fillStyle=a.fillStyle=La(r.stroke.value,s,n),Xa(this.startPosition,{x:e,y:t},o,!0))}onPointerMove(e,t,n){let{previewContext:r,canvas:i,element:a,lineWidth:o}=n;if(i&&r){let i=this.getEnd(e,t,n);this.drawLine(i.x,i.y,r,r,o),Xa(this.startPosition,i,a,!0)}}onPointerUp(e,t,n){let{previewContext:r,context:i,canvas:a,element:o,lineWidth:s}=n;if(r&&i&&a){let a=this.getEnd(e,t,n);this.drawLine(a.x,a.y,i,r,s)}Qa(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?Ja(this.startPosition,r):r}drawLine(e,t,n,r,i){A(r),us(this.startPosition,{x:e,y:t},i,n)}};function Bs(e,t,n){A(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])}var Vs=new WeakMap,Hs=new WeakMap;function Us(e,t){let n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),`fillStyle`);if(!n?.get||!n.set)return;let r=n.set.bind(e),i=n.get.call(e);Vs.set(e,e=>{i=e,r(e)}),Object.defineProperty(e,"fillStyle",{configurable:!0,get:()=>i,set:n=>{i=n;let a=typeof n==`string`&&t()?Ws(e,n):void 0;r(a??n)}})}function Ws(e,t){let n=za(t);if(!n)return;let r=ja(n),i=Hs.get(e);return i||(i=new Map,Hs.set(e,i)),i.has(r)||i.set(r,Gs(e,r)),i.get(r)??void 0}function Gs(e,t){let n=document.createElement(`canvas`);n.width=n.height=8;let r=n.getContext(`2d`);if(!r)return null;let i=r.createImageData(8,8);for(let e=0;e<8;e++)for(let n=0;n<8;n++){let r=Ma(t,n,e)?0:255;i.data.set([r,r,r,255],4*(e*8+n))}return r.putImageData(i,0,0),e.createPattern(n,`repeat`)}function Ks(e,t){let n=Vs.get(e);n?n(t):e.fillStyle=t}var qs=2;function Js(e){let t=e.map(({x:e})=>e),n=e.map(({y:e})=>e),r=Math.min(...t)-1,i=Math.min(...n)-1,a=Math.max(...t)+2-r,o=Math.max(...n)+2-i;return{x:r,y:i,width:a,height:o,mask:Ys(e,a,o),path:e}}function Ys(e,t,n){let r=Math.min(...e.map(({x:e})=>e))-1,i=Math.min(...e.map(({y:e})=>e))-1,a=new Uint8Array(t*n);return no(e,`evenodd`).forEach(e=>{let o=e.y-i,s=Math.max(e.x-r,0),c=Math.min(e.x-r+e.width,t);o>=0&&o<n&&c>s&&a.fill(1,o*t+s,o*t+c)}),a}function Xs(e,t){return vo([e,t],qs)}function Zs(e,t,n){return`#${[e,t,n].map(e=>(255-e).toString(16).padStart(2,`0`)).join(``)}`}function Qs(e,t,{canvas:n,context:r,previewContext:i}){if(!n||!r||!i)return;let a=Xs(e,t).flatMap(e=>{let t=Math.max(e.x,0),r=Math.min(e.x+e.width,n.width);return e.y>=0&&e.y<n.height&&t<r?[{...e,x:t,width:r-t}]:[]});if(a.length===0)return;let o=Math.min(...a.map(({x:e})=>e)),s=Math.min(...a.map(({y:e})=>e)),c=Math.max(...a.map(({x:e,width:t})=>e+t)),l=Math.max(...a.map(({y:e})=>e+1)),{data:u}=r.getImageData(o,s,c-o,l-s);a.forEach(({x:e,y:t,width:n})=>{for(let r=e;r<e+n;r++){let e=4*((t-s)*(c-o)+r-o);Ks(i,Zs(u[e],u[e+1],u[e+2])),i.fillRect(r,t,1,1)}})}function $s(e,t,n,r=!1){let i=Array.from({length:t},(e,t)=>t);if(t===e)return i;if(Math.abs(t-e)===1)return i.map(t=>Math.min(t,e-1));if(r)return ec(e,i,n);let a=Math.floor(e/2);if(t>e){let r=n===`columns`?Math.max(a-1,0):a;return i.map(n=>Math.floor((n*e+r)/t))}return i.map(r=>{let i=(r+1)*e-Math.floor(t/2);return n===`rows`?Math.ceil(i/t)-1:Math.min(Math.floor(i/t),e-1)})}function ec(e,t,n){let r=t.length,i;return i=n===`columns`?r<e?r-1-e%r:r%e:Math.floor((r<e?r:e-1)/2),t.map(t=>Math.floor((t*e+i)/r))}function tc(e,{width:t,height:n}){let r=nc(e.map(({x:e})=>e),t),i=nc(e.map(({y:e})=>e),n);return r.map((e,t)=>({x:e,y:i[t]}))}function nc(e,t){let n=Math.max(...e)-Math.min(...e)+3,r=10*t/n,i=r>=10?Math.floor(r):Math.ceil(r);return e.map(e=>Math.floor((e*i+5)/10))}function rc(e,t,n,r,i=!1){let a=e.createImageData(n,r);return ic(ac(t),t.width,ac(a),n,i),a}function ic(e,t,n,r,i=!1){let a=n.length/r,o=$s(t,r,`columns`,i),s=$s(e.length/t,a,`rows`,i);for(let i=0;i<a;i++){let a=s[i]*t;for(let t=0;t<r;t++)n[i*r+t]=e[a+o[t]]}}function ac({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function oc(e,t){let{context:n,selection:r,colors:i}=e;n&&r&&!r.pixels&&(r.pixels=hc(n,r,i.secondary),t||gc(n,r,i.secondary))}function sc(e,{x:t,y:n,width:r,height:i},a=!0){let{blackAndWhite:o,colors:s,context:c,drawOpaque:l,selection:u}=e;c&&u&&(oc(e,!1),u.pixels&&(u.path&&(u.path=tc(u.path,{width:r,height:i}),u.mask=Ys(u.path,r,i),u.leftOutWhite=a?{secondary:s.secondary,drawOpaque:l}:void 0),u.pixels=rc(c,u.pixels,r,i,o),Object.assign(u,{x:t,y:n,width:r,height:i,hidden:void 0})))}function cc(e,t){e.colors.secondary=t,e.selection&&(e.selection.leftOutWhite=void 0)}function lc(e){_c(e)}function uc(e){let{colors:t,drawOpaque:n,previewContext:r,selection:i}=e;if(!r||!i?.pixels)return;A(r);let{x:a,y:o,pixels:s,mask:c}=i;if(i.hidden)return;if(n&&!c){r.putImageData(s,a,o);return}let{width:l,height:u}=s,d=r.createImageData(l,u),f=vc(i,t.secondary,n);for(let e=0;e<l*u;e++)if(!f(e)){let t=4*e;d.data.set(s.data.subarray(t,t+4),t)}r.putImageData(d,a,o)}function dc(e){let t=!!e.selection?.pixels;return t&&(lc(e),A(e.previewContext)),mc(e),t}function fc(e){let t=!!e.selection?.pixels;return t&&(A(e.previewContext),e.history?.revert()),mc(e),t}function pc(e){let{context:t,colors:n,previewContext:r,selection:i}=e;t&&i&&(mc(e),i.pixels?A(r):gc(t,i,n.secondary))}function mc(e){let{selection:t}=e;if(t&&!t.pixels){let{x:n,y:r,width:i,height:a}=t;e.history?.leaveOutPixels({x:n,y:r,width:i+1,height:a+1})}e.selection=null}function hc(e,{x:t,y:n,width:r,height:i,mask:a},o){let s=e.getImageData(t,n,r,i);if(a){let{r:e,g:t,b:n}=Da(o);a.forEach((r,i)=>{r||s.data.set([e,t,n,255],4*i)})}return s}function gc(e,{x:t,y:n,width:r,height:i,mask:a},o){if(e.fillStyle=o,!a)e.fillRect(t,n,r,i);else for(let o=0;o<i;o++){let i=0;for(;i<r;){let s=i;for(;i<r&&a[o*r+i];)i++;i>s&&e.fillRect(t+s,n+o,i-s,1),i++}}}function _c({colors:e,context:t,drawOpaque:n,selection:r}){if(!t||!r?.pixels)return;let{x:i,y:a,pixels:o,mask:s}=r;if(n&&!s){t.putImageData(o,i,a);return}let c=Math.max(0,i),l=Math.max(0,a),u=Math.min(t.canvas.width,i+o.width)-c,d=Math.min(t.canvas.height,a+o.height)-l;if(u<=0||d<=0)return;let f=vc(r,e.secondary,n),p=t.getImageData(c,l,u,d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=(l+e-a)*o.width+c+t-i,r=4*n;f(n)||p.data.set(o.data.subarray(r,r+4),4*(e*u+t))}t.putImageData(p,c,l)}function vc(e,t,n){let{pixels:r,mask:i}=e,a=()=>!1,o=r&&!n?bc(r,t):a,s=r&&yc(e,t,n)?bc(r,`#ffffff`):a;return e=>!!i&&!i[e]||o(4*e)||s(4*e)}function yc(e,t,n){let r=e.leftOutWhite;if(!r)return!1;let i=Da(t),a=Da(r.secondary),o=r.drawOpaque===n&&i.r===a.r&&i.g===a.g&&i.b===a.b;return o||(e.leftOutWhite=void 0),o}function bc({data:e},t){let{r:n,g:r,b:i}=Da(t);return t=>e[t]===n&&e[t+1]===r&&e[t+2]===i}var xc={cross:{white:`M15 6h1v8h-1zM17 6h1v8h-1zM6 15h8v1h-8zM19 15h8v1h-8zM6 17h8v1h-8zM19 17h8v1h-8zM15 19h1v8h-1zM17 19h1v8h-1z`,black:`M16 6h1v9h-1zM15 14h1v1h-1zM17 14h1v1h-1zM14 15h1v3h-1zM18 15h1v3h-1zM6 16h8v1h-8zM16 16h1v1h-1zM19 16h8v1h-8zM15 18h3v1h-3zM16 19h1v8h-1z`,hotSpot:{x:16,y:16},fallback:`crosshair`},dottedCross:{white:`M14 7h1v1h-1zM14 9h1v1h-1zM14 11h1v1h-1zM14 13h1v1h-1zM6 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h1v1h-1zM22 15h1v1h-1zM14 17h1v1h-1zM14 19h1v1h-1zM14 21h1v1h-1zM14 23h1v1h-1z`,black:`M14 6h1v1h-1zM14 8h1v1h-1zM14 10h1v1h-1zM14 12h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM21 15h1v1h-1zM23 15h1v1h-1zM14 18h1v1h-1zM14 20h1v1h-1zM14 22h1v1h-1zM14 24h1v1h-1z`,hotSpot:{x:14,y:15},fallback:`crosshair`},pipette:{white:`M19 8h3v1h-3zM18 9h1v1h-1zM22 9h1v1h-1zM17 10h1v1h-1zM19 10h1v1h-1zM23 10h1v3h-1zM15 11h2v1h-2zM14 12h1v1h-1zM15 13h1v1h-1zM22 13h1v1h-1zM14 14h1v1h-1zM16 14h1v3h-1zM21 14h1v1h-1zM13 15h1v1h-1zM15 15h1v3h-1zM17 15h1v1h-1zM20 15h1v2h-1zM12 16h1v1h-1zM14 16h1v3h-1zM18 16h1v1h-1zM11 17h1v1h-1zM13 17h1v3h-1zM17 17h1v1h-1zM19 17h1v1h-1zM10 18h1v1h-1zM12 18h1v3h-1zM16 18h1v1h-1zM9 19h1v1h-1zM11 19h1v3h-1zM15 19h1v1h-1zM8 20h1v3h-1zM10 20h1v2h-1zM14 20h1v1h-1zM13 21h1v1h-1zM12 22h1v1h-1zM9 23h3v1h-3z`,black:`M19 9h3v1h-3zM18 10h1v6h-1zM20 10h3v3h-3zM17 11h1v4h-1zM19 11h1v6h-1zM15 12h2v1h-2zM16 13h1v1h-1zM20 13h2v1h-2zM15 14h1v1h-1zM20 14h1v1h-1zM14 15h1v1h-1zM13 16h1v1h-1zM17 16h1v1h-1zM12 17h1v1h-1zM16 17h1v1h-1zM11 18h1v1h-1zM15 18h1v1h-1zM10 19h1v1h-1zM14 19h1v1h-1zM9 20h1v3h-1zM13 20h1v1h-1zM12 21h1v1h-1zM10 22h2v1h-2z`,hotSpot:{x:8,y:23},fallback:`crosshair`},pencil:{white:`M18 8h3v1h-3zM17 9h1v1h-1zM21 9h1v1h-1zM16 10h1v2h-1zM18 10h3v2h-3zM22 10h1v2h-1zM15 12h1v2h-1zM18 12h2v1h-2zM21 12h1v2h-1zM17 13h1v4h-1zM14 14h1v2h-1zM16 14h1v5h-1zM18 14h1v1h-1zM20 14h1v2h-1zM13 16h1v2h-1zM15 16h1v4h-1zM19 16h1v2h-1zM12 18h1v6h-1zM14 18h1v1h-1zM18 18h1v2h-1zM17 20h1v1h-1zM16 21h1v1h-1zM15 22h1v1h-1zM14 23h1v1h-1zM13 24h1v1h-1z`,black:`M18 9h3v1h-3zM17 10h1v3h-1zM21 10h1v2h-1zM16 12h1v2h-1zM20 12h1v2h-1zM18 13h2v1h-2zM15 14h1v2h-1zM19 14h1v2h-1zM18 15h1v3h-1zM14 16h1v2h-1zM17 17h1v3h-1zM13 18h1v6h-1zM14 19h1v4h-1zM16 19h1v2h-1zM15 20h1v2h-1z`,hotSpot:{x:12,y:24},fallback:`crosshair`},magnifier:{white:`M13 7h4v1h-4zM11 8h2v1h-2zM17 8h2v1h-2zM10 9h1v1h-1zM13 9h4v10h-4zM19 9h1v1h-1zM9 10h1v2h-1zM11 10h2v8h-2zM17 10h2v8h-2zM20 10h1v2h-1zM8 12h1v4h-1zM10 12h1v4h-1zM19 12h1v4h-1zM21 12h1v4h-1zM9 16h1v2h-1zM20 16h1v2h-1zM10 18h1v1h-1zM17 18h1v1h-1zM21 18h1v1h-1zM11 19h2v1h-2zM18 19h1v1h-1zM22 19h1v1h-1zM13 20h5v1h-5zM19 20h1v1h-1zM23 20h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h1v2h-1zM19 22h1v1h-1zM21 22h1v1h-1zM20 23h1v1h-1zM23 23h1v1h-1zM21 24h2v1h-2z`,black:`M13 8h4v1h-4zM11 9h2v1h-2zM17 9h2v1h-2zM10 10h1v2h-1zM19 10h1v2h-1zM9 12h1v4h-1zM20 12h1v4h-1zM10 16h1v2h-1zM19 16h1v4h-1zM11 18h2v1h-2zM18 18h1v1h-1zM20 18h1v3h-1zM13 19h5v1h-5zM21 19h1v3h-1zM18 20h1v1h-1zM22 20h1v4h-1zM19 21h1v1h-1zM23 21h1v2h-1zM20 22h1v1h-1zM21 23h1v1h-1z`,hotSpot:{x:10,y:9},fallback:`zoom-in`},move:{white:`M8 0h2v1h-2zM7 1h1v1h-1zM10 1h1v1h-1zM6 2h1v1h-1zM11 2h1v1h-1zM5 3h1v2h-1zM12 3h1v2h-1zM6 4h2v1h-2zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h1v3h-1zM10 5h1v3h-1zM13 5h2v1h-2zM2 6h1v1h-1zM4 6h1v2h-1zM13 6h1v2h-1zM15 6h1v1h-1zM1 7h1v1h-1zM5 7h2v1h-2zM11 7h2v1h-2zM16 7h1v1h-1zM0 8h1v2h-1zM17 8h1v2h-1zM1 10h1v1h-1zM4 10h4v1h-4zM10 10h4v1h-4zM16 10h1v1h-1zM2 11h1v1h-1zM4 11h1v2h-1zM7 11h1v3h-1zM10 11h1v3h-1zM13 11h1v2h-1zM15 11h1v1h-1zM3 12h1v1h-1zM14 12h1v1h-1zM5 13h2v1h-2zM11 13h2v1h-2zM5 14h1v1h-1zM12 14h1v1h-1zM6 15h1v1h-1zM11 15h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM8 17h2v1h-2z`,black:`M8 1h2v16h-2zM7 2h1v2h-1zM10 2h1v2h-1zM6 3h1v1h-1zM11 3h1v1h-1zM3 6h1v6h-1zM14 6h1v6h-1zM2 7h1v4h-1zM15 7h1v4h-1zM1 8h1v2h-1zM4 8h4v2h-4zM10 8h4v2h-4zM16 8h1v2h-1zM6 14h2v1h-2zM10 14h2v1h-2zM7 15h1v1h-1zM10 15h1v1h-1z`,hotSpot:{x:9,y:9},fallback:`move`},leftRight:{white:`M11 11h2v1h-2zM20 11h2v1h-2zM10 12h1v1h-1zM12 12h1v3h-1zM20 12h1v3h-1zM22 12h1v1h-1zM9 13h1v1h-1zM23 13h1v1h-1zM8 14h1v1h-1zM13 14h7v1h-7zM24 14h1v1h-1zM7 15h1v1h-1zM25 15h1v1h-1zM8 16h1v1h-1zM12 16h9v1h-9zM24 16h1v1h-1zM9 17h1v1h-1zM12 17h1v3h-1zM20 17h1v3h-1zM23 17h1v1h-1zM10 18h1v1h-1zM22 18h1v1h-1zM11 19h1v1h-1zM21 19h1v1h-1z`,black:`M11 12h1v7h-1zM21 12h1v7h-1zM10 13h1v5h-1zM22 13h1v5h-1zM9 14h1v3h-1zM23 14h1v3h-1zM8 15h1v1h-1zM12 15h9v1h-9zM24 15h1v1h-1z`,hotSpot:{x:16,y:15},fallback:`ew-resize`},upDown:{white:`M15 7h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM13 9h1v1h-1zM17 9h1v1h-1zM12 10h1v1h-1zM18 10h1v1h-1zM11 11h1v2h-1zM19 11h1v2h-1zM12 12h3v1h-3zM16 12h3v1h-3zM14 13h1v6h-1zM16 13h1v6h-1zM11 18h3v1h-3zM17 18h3v1h-3zM11 19h1v1h-1zM19 19h1v1h-1zM12 20h1v1h-1zM18 20h1v1h-1zM13 21h1v1h-1zM17 21h1v1h-1zM14 22h1v1h-1zM16 22h1v1h-1zM15 23h1v1h-1z`,black:`M15 8h1v15h-1zM14 9h1v3h-1zM16 9h1v3h-1zM13 10h1v2h-1zM17 10h1v2h-1zM12 11h1v1h-1zM18 11h1v1h-1zM12 19h3v1h-3zM16 19h3v1h-3zM13 20h2v1h-2zM16 20h2v1h-2zM14 21h1v1h-1zM16 21h1v1h-1z`,hotSpot:{x:15,y:15},fallback:`ns-resize`},fallingDiagonal:{white:`M9 9h7v1h-7zM9 10h1v6h-1zM15 10h1v1h-1zM14 11h1v1h-1zM13 12h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1zM15 14h1v1h-1zM10 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM20 15h2v1h-2zM15 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM21 16h1v6h-1zM16 17h1v1h-1zM18 17h1v1h-1zM17 18h1v1h-1zM16 19h1v1h-1zM15 20h1v2h-1zM16 21h5v1h-5z`,black:`M10 10h5v1h-5zM10 11h4v1h-4zM10 12h3v1h-3zM10 13h2v1h-2zM13 13h1v1h-1zM10 14h1v1h-1zM14 14h1v1h-1zM15 15h1v1h-1zM16 16h1v1h-1zM20 16h1v5h-1zM17 17h1v1h-1zM19 17h1v4h-1zM18 18h1v3h-1zM17 19h1v2h-1zM16 20h1v1h-1z`,hotSpot:{x:15,y:15},fallback:`nwse-resize`},risingDiagonal:{white:`M16 9h7v1h-7zM16 10h1v1h-1zM22 10h1v5h-1zM17 11h1v1h-1zM18 12h1v1h-1zM17 13h1v1h-1zM19 13h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM10 15h2v1h-2zM15 15h1v1h-1zM17 15h1v1h-1zM21 15h2v1h-2zM10 16h1v5h-1zM12 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM13 17h1v1h-1zM15 17h1v1h-1zM14 18h1v1h-1zM15 19h1v1h-1zM16 20h1v1h-1zM10 21h7v1h-7z`,black:`M17 10h5v1h-5zM18 11h4v1h-4zM19 12h3v1h-3zM18 13h1v1h-1zM20 13h2v1h-2zM17 14h1v1h-1zM21 14h1v1h-1zM16 15h1v1h-1zM11 16h1v1h-1zM15 16h1v1h-1zM11 17h2v1h-2zM14 17h1v1h-1zM11 18h3v1h-3zM11 19h4v1h-4zM11 20h5v1h-5z`,hotSpot:{x:16,y:15},fallback:`nesw-resize`},fill:{white:`M14 8h2v1h-2zM13 9h1v1h-1zM16 9h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h2v1h-2zM11 11h1v1h-1zM13 11h3v1h-3zM18 11h1v1h-1zM10 12h1v1h-1zM12 12h3v1h-3zM16 12h2v1h-2zM19 12h1v1h-1zM9 13h1v1h-1zM11 13h6v1h-6zM20 13h1v1h-1zM8 14h1v2h-1zM10 14h6v1h-6zM21 14h1v1h-1zM11 15h1v1h-1zM13 15h2v1h-2zM20 15h1v1h-1zM22 15h1v2h-1zM9 16h2v1h-2zM12 16h2v1h-2zM19 16h2v1h-2zM10 17h1v1h-1zM12 17h1v1h-1zM18 17h2v1h-2zM21 17h1v1h-1zM11 18h1v1h-1zM17 18h2v1h-2zM20 18h1v1h-1zM12 19h1v1h-1zM16 19h2v1h-2zM19 19h1v1h-1zM13 20h1v1h-1zM15 20h2v1h-2zM18 20h1v1h-1zM14 21h1v1h-1zM17 21h1v1h-1zM15 22h2v1h-2z`,black:`M14 9h2v1h-2zM13 10h1v1h-1zM15 10h1v1h-1zM8 11h3v1h-3zM12 11h1v1h-1zM16 11h2v1h-2zM7 12h3v1h-3zM11 12h1v1h-1zM15 12h1v1h-1zM18 12h1v1h-1zM6 13h3v1h-3zM10 13h1v1h-1zM17 13h3v1h-3zM6 14h2v2h-2zM9 14h1v1h-1zM16 14h5v1h-5zM9 15h2v1h-2zM12 15h1v1h-1zM15 15h5v1h-5zM21 15h1v2h-1zM6 16h3v4h-3zM11 16h1v2h-1zM14 16h5v1h-5zM13 17h5v1h-5zM20 17h1v1h-1zM12 18h5v1h-5zM19 18h1v1h-1zM13 19h3v1h-3zM18 19h1v1h-1zM7 20h2v2h-2zM14 20h1v1h-1zM17 20h1v1h-1zM15 21h2v1h-2zM8 22h1v1h-1z`,hotSpot:{x:8,y:22},fallback:`crosshair`},airbrush:{white:`M12 10h1v1h-1zM14 10h4v1h-4zM18 11h1v1h-1zM12 12h1v4h-1zM15 12h2v1h-2zM19 12h1v1h-1zM14 13h2v1h-2zM17 13h2v1h-2zM20 13h1v1h-1zM14 14h1v1h-1zM17 14h3v1h-3zM21 14h1v1h-1zM16 15h1v1h-1zM18 15h3v1h-3zM22 15h1v1h-1zM13 16h1v1h-1zM17 16h1v1h-1zM19 16h3v1h-3zM23 16h1v2h-1zM14 17h1v1h-1zM18 17h1v1h-1zM20 17h2v1h-2zM15 18h1v1h-1zM19 18h1v1h-1zM22 18h1v1h-1zM16 19h1v1h-1zM21 19h1v1h-1zM17 20h1v1h-1zM20 20h1v1h-1zM18 21h2v1h-2z`,black:`M9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1zM12 11h6v1h-6zM7 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM13 12h2v1h-2zM17 12h2v1h-2zM8 13h1v1h-1zM10 13h1v1h-1zM13 13h1v2h-1zM16 13h1v1h-1zM19 13h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM15 14h2v1h-2zM20 14h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM13 15h3v1h-3zM17 15h1v1h-1zM21 15h1v1h-1zM7 16h1v1h-1zM9 16h1v1h-1zM14 16h3v1h-3zM18 16h1v1h-1zM22 16h1v2h-1zM8 17h1v1h-1zM15 17h3v1h-3zM19 17h1v1h-1zM7 18h1v1h-1zM9 18h1v1h-1zM16 18h3v1h-3zM20 18h2v1h-2zM8 19h1v1h-1zM17 19h4v1h-4zM7 20h1v1h-1zM18 20h2v1h-2zM8 21h1v1h-1zM7 22h1v1h-1z`,hotSpot:{x:7,y:22},fallback:`crosshair`}};function Sc({white:e,black:t}){return`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' shape-rendering='crispEdges'><path fill='#fff' d='${e}'/><path d='${t}'/></svg>`}var Cc={"%":`%25`,"#":`%23`,'"':`%22`,"<":`%3C`,">":`%3E`};function wc(e){let t=Sc(e).replaceAll(/[%#"<>]/g,e=>Cc[e]),{hotSpot:n,fallback:r}=e;return`url("data:image/svg+xml,${t}") ${n.x} ${n.y}, ${r}`}var j=Object.fromEntries(Object.entries(xc).map(([e,t])=>[e,wc(t)])),Tc={move:j.move,"ew-resize":j.leftRight,"ns-resize":j.upDown,"nwse-resize":j.fallingDiagonal,"nesw-resize":j.risingDiagonal};function Ec(e){let t=br(e);return Tc[t]??t}function Dc({x:e,y:t,width:n,height:r},i){let a=e*i,o=t*i,s=(e+n)*i-1,c=(t+r)*i-1,l=(e,t,n)=>({x:n,y:e,width:1,height:t-e+1}),u=e=>({x:a,y:e,width:s-a+1,height:1});return[u(o),u(c),l(o,c-1,a),l(o+1,c,s)].filter(e=>e.width>0&&e.height>0)}function Oc(e){let{outline:t,lostOutline:n,leftOutline:r}=e??{};return t?n?[n,t]:[t]:r?[r]:[]}function kc({selection:e}){return e?.leftOutline?(e.leftOutline=void 0,!0):!1}var Ac={horizontal:`middle`,vertical:`middle`};function jc(e,t){return!!e&&Math.floor(e.x)===Math.floor(t.x)&&Math.floor(e.y)===Math.floor(t.y)}var Mc=class{constructor(){this.startPosition={x:0,y:0},this.scaledInDrag=!1,this.ctrlAtPress=!1,this.shiftAtPress=!1,this.shiftAtBoxPressBefore=!1,this.keptFloating=!1,this.scaledWhileHandleHeld=!1,this.opensMenu=!1,this.ignoresDrag=!1}onPointerDown(e,t,n,r,i){let a=this.onScreen(e,t,n,i);this.pressPosition=a,this.heldAt=a,this.scaledAt=void 0,this.grip=void 0,this.handle=void 0,this.scaledWhileHandleHeld=!1,this.dirtyBeforeMove=void 0,this.opensMenu=r?.stroke.key===`secondary`,this.ignoresDrag=!1;let{selection:o}=n;kc(n)&&k(n.element);let s=this.hit(n,a);if(o&&s&&this.opensMenu)this.ignoresDrag=!0,vr(s)&&this.requestMenu({x:e,y:t},!0,n);else if(o&&s){if(vr(s))this.grip={x:e-o.x,y:t-o.y},this.scaledInDrag=!1,this.keptFloating=!1,this.ctrlAtPress=n.ctrlKey,this.shiftAtPress=n.shiftKey&&!n.ctrlKey,this.shiftAtBoxPressBefore=n.boxPress.shift,n.boxPress.shift=this.shiftAtPress,this.hidePaste(n,o);else{this.handle=s;let{x:e,y:t,width:r,height:i}=o;this.handleBox={x:e,y:t,width:r,height:i},this.handleScroll=di(n)}}else this.beginArea(e,t),dc(n)&&n.history?.commit(),k(n.element)}onPointerMove(e,t,n,r,i){let{selection:a}=n,o=this.onScreen(e,t,n,i);if(!this.ignoresDrag){if((this.grip||this.handle)&&(this.heldAt=o),this.grip)jc(this.scaledAt,o)||!a?.moving&&this.isAtPress(o)||this.moveSelection(e,t,n);else if(this.handle){let r=jc(this.scaledAt??this.pressPosition,o);(a?.outline||!r)&&this.showStretch(e,t,n)}else this.dragArea(e,t,n)}}onPointerUp(e,t,n,r,i){let a=this.onScreen(e,t,n,i);if(this.ignoresDrag)return this.ignoresDrag=!1,!1;if(this.grip)return this.endMove(e,t,n,a),!1;if(this.handle)return this.endStretch(e,t,n,a),!1;let{element:o,previewContext:s}=n;A(s),Qa(o);let c=this.endArea(e,t,n);c&&(n.selection=c,k(o));let l=this.opensMenu&&this.getMenuPointAfterArea(n,e,t);l&&this.requestMenu(l,!1,n)}isDrawing(e){return!!e?.selection?.pixels}onFinish(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=dc(e);return t&&k(e.element),n}onCancel(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=fc(e);return t&&k(e.element),n}onUndo(e){return e.selection?.pixels?(this.onFinish(e),e.history?.commit(),!1):this.onCancel(e)}onDragCancel(e,t){let{element:n,selection:r}=e;return this.ignoresDrag?(this.ignoresDrag=!1,!0):(this.grip&&(e.boxPress.shift=this.shiftAtBoxPressBefore),!this.handle||!r?this.grip&&this.ctrlAtPress&&r?.moving?(this.cancelCopy(e),!0):(this.restoreDirty(e),!1):(this.handle=void 0,r.outline=void 0,t===`escape`?(r.leftOutline=r.lostOutline,this.lift(e,!1)):this.scaledWhileHandleHeld?(e.history?.revert(),r.hidden=!0,r.pasted=void 0):this.lift(e,!0),r.lostOutline=void 0,Qa(n),k(n),!0))}restoreDirty({document:e}){this.dirtyBeforeMove!==void 0&&(e.dirty=this.dirtyBeforeMove,this.dirtyBeforeMove=void 0)}cancelCopy(e){let{element:t,history:n,previewContext:r}=e;this.grip=void 0,this.dirtyBeforeMove=void 0,A(r),e.selection=null,this.keptFloating?n?.revert():n?.canRedo()?n.redo():n?.dropLast(),k(t)}keepsDragOnEscape(e){return e}hidesPosition(e,t,n,r){if(this.handle)return!0;if(this.grip)return!n.selection?.moving;let i=this.onScreen(e,t,n,r);return!!this.hit(n,i)}getCursor(e,t,n,r){let i=this.grip?Ac:this.handle,a=this.onScreen(e,t,n,r),o=i??this.hit(n,a);return o&&Ec(o)}getMenuPointAfterArea(e,t,n){return{x:t,y:n}}requestMenu(e,t,{element:n}){this.opensMenu=!1,n?.dispatchEvent(new CustomEvent(`selection-menu`,{detail:{point:e,onPress:t}}))}beginArea(e,t){this.startPosition={x:e,y:t}}dragArea(e,t,n){let{element:r,previewContext:i}=n,a=this.getEndPosition(e,t,n);Bs(this.startPosition,a,i),Xa(this.startPosition,a,r)}endArea(e,t,n){let r=this.startPosition,i=this.getEndPosition(e,t,n);if(i.x!==r.x&&i.y!==r.y)return{x:Math.min(r.x,i.x),y:Math.min(r.y,i.y),width:Math.abs(i.x-r.x)+1,height:Math.abs(i.y-r.y)+1}}moveSelection(e,t,n){let{element:r,selection:i}=n;if(!i||!this.grip)return;i.moving||(this.beginMove(n,i),k(r));let a=this.getScaleShift(i);i.x=e-this.grip.x-a.x,i.y=t-this.grip.y-a.y,this.scaledAt=void 0,this.leavesTrail()&&lc(n),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}beginMove(e,t){let{liftedWithoutStep:n,liftedWithStep:r}=t;t.moving=!0,t.hidden=void 0,t.liftedWithoutStep=void 0,t.liftedWithStep=void 0,t.pixels?this.shiftAtBoxPressBefore?(this.keptFloating=!0,this.keepFloating(e,n,r)):(this.ctrlAtPress||this.shiftAtPress&&!t.pasted)&&(n&&e.history?.repeatLast(),lc(e),e.history?.commit()):(this.dirtyBeforeMove=e.document?.dirty,this.leavesCopy()?oc(e,!0):this.lift(e,!1))}keepFloating(e,t,n){let{history:r}=e;this.leavesCopy()&&(t||n)&&(t&&r?.repeatLast(),this.ctrlAtPress||r?.replaceLast())}lift(e,t){e.selection?.pixels||e.history?.commit(),oc(e,t)}leavesCopy(){return this.ctrlAtPress||this.shiftAtPress}leavesTrail(){return this.shiftAtPress}endMove(e,t,n,r){let{element:i,selection:a}=n,o=this.grip;!a||!o||(a.moving||e-o.x!==a.x||t-o.y!==a.y||!this.isAtPress(r)?(jc(this.scaledAt,r)||this.moveSelection(e,t,n),a.moving=!1,k(i)):this.shiftAtPress&&a.pasted&&a.hidden&&this.emptyPaste(n,a)),this.grip=void 0}hidePaste(e,t){this.shiftAtPress&&t.pasted&&t.pixels&&(t.hidden=!0,k(e.element))}emptyPaste(e,t){let{colors:n,context:r,element:i}=e;r&&(t.pixels=Nc(r,t,n.secondary)),t.hidden=void 0,k(i)}onScaleWhileHeld(e){let{selection:t}=e;return this.handle&&t?(this.lift(e,!1),t.lostOutline=t.outline??t.lostOutline,this.scaledWhileHandleHeld=!0,this.scaledAt=this.heldAt,t.outline=void 0,!0):this.grip?(this.scaledInDrag=!0,this.scaledAt=this.heldAt,!0):!1}getScaleShift({width:e,height:t}){return this.scaledInDrag?{x:Math.floor(e/2),y:Math.floor(t/2)}:{x:0,y:0}}showStretch(e,t,n){let{element:r,selection:i}=n;if(!i||!this.handle)return;let a=this.getStretchedBox(this.getHeldBox(i,n),this.handle,e,t);i.outline=a,r?.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Za(a.width,a.height,r),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endStretch(e,t,n,r){let{element:i,selection:a}=n,o=this.handle;if(this.handle=void 0,!a||!o)return;let s=!!a.outline||this.scaledWhileHandleHeld||!this.isAtPress(r),c=this.getStretchedBox(this.getHeldBox(a,n),o,e,t),l=c.x===a.x&&c.y===a.y&&c.width===a.width&&c.height===a.height;a.outline=void 0,a.lostOutline=void 0,this.lift(n,!1),a.hidden=void 0,s&&!l&&sc(n,c),Qa(i),k(i)}getHeldBox(e,t){let n=this.handleBox??e,r=this.handleScroll??{x:0,y:0},i=di(t),{magnifierSize:a}=t;return{...n,x:n.x+Math.round((i.x-r.x)/a),y:n.y+Math.round((i.y-r.y)/a)}}getStretchedBox({x:e,y:t,width:n,height:r},{horizontal:i,vertical:a},o,s){let c=e+n,l=t+r;return i===`right`?c=Math.max(o,e+1):i===`left`&&(e=Math.min(o,c-1)),a===`bottom`?l=Math.max(s,t+1):a===`top`&&(t=Math.min(s,l-1)),{x:e,y:t,width:c-e,height:l-t}}isAtPress(e){return jc(this.pressPosition,e)}onScreen(e,t,{magnifierSize:n},r){return r??{x:e*n,y:t*n}}hit({magnifierSize:e,selection:t},n){if(t)return yr(_r(t,e),n)}getEndPosition(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width-1,e)),y:Math.max(0,Math.min(n.height-1,t))}:{x:e,y:t}}};function Nc(e,{x:t,y:n,width:r,height:i},a){let o=e.createImageData(r,i),{r:s,g:c,b:l}=Da(a);for(let e=0;e<r*i;e++)o.data.set([s,c,l,255],4*e);let{width:u,height:d}=e.canvas,f=Math.max(t,0),p=Math.max(n,0),ee=Math.min(t+r,u),m=Math.min(n+i,d);if(f<ee&&p<m){let i=e.getImageData(f,p,ee-f,m-p);for(let e=0;e<m-p;e++){let a=4*e*(ee-f);o.data.set(i.data.subarray(a,a+4*(ee-f)),4*((p-n+e)*r+f-t))}}return o}function Pc({x:e,y:t,width:n,height:r}){return{x:e+n-1,y:t+r-1}}function Fc({x:e,y:t},{width:n,height:r},i){let a=e+n>i.width?e-n:e,o=t+r>i.height?i.height-r:t;return{x:Math.max(0,Math.min(a,i.width-n)),y:Math.max(0,o)}}var Ic=class extends Mc{onFinish(e){return this.corners=void 0,super.onFinish(e)}onCancel(e){return this.corners=void 0,super.onCancel(e)}beginArea(e,t){this.corners=[{x:e,y:t}]}dragArea(e,t,n){let r=this.getPath(n);if(!r)return;let i=this.getCorner(e,t,n),a=Lc(r,i);a&&Qs(a,i,n),Xa(r[0],i,n.element,!0)}endArea(e,t,n){let r=this.getPath(n);if(this.corners=void 0,r)return Lc(r,this.getCorner(e,t,n)),Js(r)}getMenuPointAfterArea({selection:e}){return e?Pc(e):void 0}getPath({canvas:e}){let t=this.corners?.[0];return t&&(!e||t.x>=0&&t.y>=0&&t.x<e.width&&t.y<e.height)?this.corners:void 0}getCorner(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:{x:e,y:t}}};function Lc(e,t){let n=e[e.length-1];if(t.x!==n.x||t.y!==n.y)return e.push(t),n}var Rc=class extends ps{onPointerHover(e,t,{canvas:n,element:r,eraserSize:i,colors:a}){if(!n)return;let o=e>0&&e<n.width&&t>0&&t<n.height,[s,c,l]=this.getFillRectArgs(e,t,i),u=o?{x:s,y:c,size:l,color:a.secondary}:void 0;r?.dispatchEvent(new CustomEvent(`tool-cursor`,{detail:u,bubbles:!0,composed:!0}))}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}getStroke(e,t,{eraserSize:n}){return ys(e,t,{type:`square`,size:n})}paint(e,{stroke:t,fill:n},r){let{context:i}=r;i&&(t.key===`primary`?(i.fillStyle=n.value,ls(e,i)):Bc(e,Ua(n.value,r),Ua(t.value,r),i))}},zc=64;function Bc(e,t,n,r){let i=new Map;for(let t of Vc(e,r.canvas)){let e=Math.floor(t.y/zc),n=i.get(e);n?n.push(t):i.set(e,[t])}for(let e of i.values())Hc(e,t,n,r)}function Vc(e,{width:t,height:n}){return e.flatMap(e=>{let r=Math.max(e.x,0),i=Math.min(e.x+e.width,t),a=Math.min(e.y+e.height,n),o=[];for(let t=Math.max(e.y,0);t<a&&r<i;t++)o.push({x:r,y:t,width:i-r,height:1});return o})}function Hc(e,t,n,r){let i=Math.min(...e.map(({x:e})=>e)),a=Math.min(...e.map(({y:e})=>e)),o=Math.max(...e.map(e=>e.x+e.width))-i,s=Math.max(...e.map(({y:e})=>e))+1-a,c=r.getImageData(i,a,o,s),{data:l}=c;for(let r of e)for(let e=r.x;e<r.x+r.width;e++){let s=4*((r.y-a)*o+(e-i)),c=t(e,r.y);if(l[s]===c.r&&l[s+1]===c.g&&l[s+2]===c.b){let{r:t,g:i,b:a}=n(e,r.y);l[s]=t,l[s+1]=i,l[s+2]=a}}r.putImageData(c,i,a)}function Uc(e){return((e+3)%8+8)%8<4}function Wc(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=new Map,s=(e,t)=>{let n=`${e},${t}`;o.has(n)?o.delete(n):o.set(n,{x:e,y:t})};for(let e=n;e<r;e++)Uc(e)&&(s(e,i),s(e,a));for(let e=i;e<=a;e++)Uc(e)&&s(r,e);let[c,l]=[i+2,a-1];for(let e=Math.min(c,l+1);e<=Math.max(l,c-1);e++)Uc(e)&&s(n,e);return[...o.values()]}function Gc(e,t,n,r){if(!n||!r)return;A(r);let i=Math.min(e.x,t.x),a=Math.min(e.y,t.y),o=Math.abs(t.x-e.x)+1,s=Math.abs(t.y-e.y)+1,c=Math.max(s,2),l=[{x:i,y:a,width:o,height:1},{x:i,y:a+s-1,width:o,height:1},{x:i,y:a,width:1,height:c},{x:i+o-1,y:a,width:1,height:c}].map(e=>({...e,data:n.getImageData(e.x,e.y,e.width,e.height).data}));for(let n of Wc(e,t)){let e=l.find(({x:e,y:t,width:r,height:i})=>Kc(n,e,t,r,i)),{width:t,height:i}=r.canvas;if(e&&Kc(n,0,0,t,i)){let t=4*(n.x-e.x+(n.y-e.y)*e.width),[i,a,o]=e.data.slice(t,t+3);Ks(r,`rgb(${255-i} ${255-a} ${255-o})`),r.fillRect(n.x,n.y,1,1)}}}function Kc({x:e,y:t},n,r,i,a){return e>=n&&t>=r&&e<n+i&&t<r+a}function qc(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}var Jc={width:343,height:51},Yc=55;function Xc({x:e,y:t},n){let{width:r,height:i}=Jc;return n.x<e+r&&e<n.x+n.width&&n.y<t+i&&t<n.y+n.height}function Zc(e,t,n=0){let r={x:e.x,y:Math.max(n,e.y)};return Xc(r,t)?{x:r.x,y:t.y-Yc}:r}var Qc={x:11,y:0};function $c({x:e,y:t},n){return e+Jc.width<=n.x||e>=n.x+n.width||t>=n.y+n.height}function el(e,{picture:t,app:n},r){let i={x:n.x+Qc.x,y:n.y+Qc.y},a=e.fontsWindow;e.fontsWindow=Zc(a&&!$c(a,r)?a:i,{x:t.x+(e.x??0),y:t.y+(e.y??0),width:e.width??0,height:e.height??0},r.y)}function tl(e,t,n,r,i){let a=i??{x:0,y:0,...r},[o,s]=ol(e.x,Math.max(a.x,t.x),n.width,al(a.x+a.width,r.width)),[c,l]=ol(e.y,Math.max(a.y,t.y),n.height,nl(r,a));return{x:o,y:c,width:s,height:l}}function nl(e,t){let n=t??{x:0,y:0,...e};return al(n.y+n.height,e.height)}function rl({y:e,height:t},n,r,i,a){let o=r*i;if(o<=t)return t;let s=t+Math.ceil((o-t)/i)*i;return e+s<=a?s:r>n&&r>1?void 0:t}function il(e,t,n){let r=n??{x:0,y:0,...t},i=(e,t,n,r)=>Math.max(t,Math.min(n,r,e));return{x:i(e.x,r.x,r.x+r.width,t.width-1),y:i(e.y,r.y,r.y+r.height,t.height-1)}}function al(e,t){return e>=t?t+1:e}function ol(e,t,n,r){let i=Math.min(e,t),a=Math.max(Math.abs(t-e),n);return[i,Math.min(a,r-i)]}function sl(e){let{active:t,x:n,y:r,width:i,height:a}=e;if(t&&n!==void 0&&r!==void 0&&i!==void 0&&a!==void 0)return{x:n,y:r,width:i,height:a}}function cl(e,t){return e<t+3}function ll({width:e,height:t},n,r,i){let a=!cl(e,n)&&t>=r,o=i!==void 0&&i.width>=1&&i.height>=8;return a||o}function ul(e,t,n,r){let i=r??{x:0,y:0,...n},a=(e,t,n,r)=>Math.abs(Math.max(n,Math.min(n+r-1,t))-e);return{width:a(e.x,t.x,i.x,i.width),height:a(e.y,t.y,i.y,i.height)}}function dl({y:e,height:t},n,r){return Math.max(t,Math.floor((r-e)/n)*n)}function fl(e,t,n){let{x:r,y:i,width:a,height:o}=e,s=Math.floor(n.x/t),c=Math.floor(n.y/t);return s>=r&&s<r+a&&c>=i&&c<i+o?void 0:yr(_r(e,t),n)}function pl(e){return vr(e)?`default`:br(e)}function ml(e,t,n){return{...e,x:vl(e.x,e.width,t.x,n.x,n.x+n.width),y:vl(e.y,e.height,t.y,n.y,n.y+n.height)}}var hl=3;function gl(e,{horizontal:t,vertical:n},r,i,a,o){let[s,c]=yl(e.x,e.width,t,r.x,i.width,[a.x,_l(a.x+a.width,o.width)]),[l,u]=yl(e.y,e.height,n,r.y,i.height,[a.y,_l(a.y+a.height,o.height)]);return{x:s,y:l,width:c,height:u}}function _l(e,t){return e<t?e-hl:t}function vl(e,t,n,r,i){let a=e+n;return n>0?Math.min(a,Math.max(e,i-t)):n<0?Math.max(a,Math.min(e,r)):e}function yl(e,t,n,r,i,[a,o]){if(n===`left`||n===`top`){let n=e+t,o=Math.max(e+r,Math.min(e,a)),s=Math.min(o,n-i);return[s,n-s]}if(n===`right`||n===`bottom`){let n=Math.min(t+r,Math.max(t,o-e));return[e,Math.max(n,i)]}return[e,t]}function bl(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}var xl=1e3,Sl={ascent:.9,descent:.2};function Cl(e){return Math.round(e*4/3)+3}function wl(e,t,n){let r=t+n;if(Number.isNaN(r)||r<.01)return Math.max(1,Math.floor(e));let i=r=>Math.round(t*r)+Math.round(n*r)<=e,a=Math.floor(e/(t+n))+1;for(;a>1&&!i(a)&&a-1<a;)a--;return Math.max(1,a)}function Tl({font:e,bold:t,italic:n},r){return`${n?`italic `:``}${t?`bold `:``}${r}px ${bl(e)}`}function El(e,t){e.font=Tl(t,xl);let n=e.measureText(``),r=(n.fontBoundingBoxAscent??Sl.ascent*xl)/xl,i=(n.fontBoundingBoxDescent??Sl.descent*xl)/xl,a=Cl(t.size),o=wl(a,r,i);return{font:Tl(t,o),pixels:o,pitch:a,baseline:Math.round(r*o)}}var Dl={a:64,b:14,c:27,d:35,e:100,f:20,g:14,h:42,i:63,j:3,k:6,l:35,m:20,n:56,o:56,p:17,q:4,r:49,s:56,t:71,u:31,v:10,w:18,x:3,y:18,z:2," ":166};function Ol(e,t){e.font=El(e,t).font;let n=Object.entries(Dl).reduce((t,[n,r])=>t+e.measureText(n).width*r,0);return Math.round(n/1e3)}function kl(e,t){return{width:5*Ol(e,t),height:El(e,t).pitch}}var Al=class{onPointerDown(e,t,n,r,i){let a=sl(n.text),o=a&&this.hitFrame(a,e,t,n,i);a&&o?this.boxDrag={handle:o,press:{x:e,y:t},box:a}:(this.press={x:e,y:t},Xa(this.press,this.press,n.element))}onPointerMove(e,t,n){if(this.boxDrag){this.dragBox(e,t,n);return}let{canvas:r,context:i,element:a,previewContext:o}=n;if(!this.press||!r)return;let s=fi(n),c=il({x:e,y:t},r,s);Gc(this.press,c,i,o),Xa(this.press,c,a)}onPointerUp(e,t,n){if(this.boxDrag)return this.dragBox(e,t,n),this.boxDrag=void 0,!1;let{canvas:r,element:i,previewContext:a,text:o}=n;A(a);let s=this.press;if(this.press=void 0,!s||!r||!a)return;let c=fi(n),l=tl(s,{x:e,y:t},kl(a,o),r,c),u=ul(s,{x:e,y:t},r,c);Object.assign(o,l,{active:!0,reach:u}),this.made={width:l.width,height:l.height};let d=S(i),f=d?er(d):void 0,p=ir(d),ee=({left:e,top:t})=>f?Xn({x:e,y:t},f):{x:e,y:t};el(o,{picture:ee(r.getBoundingClientRect()),app:ee(d?.getBoundingClientRect()??{left:0,top:0})},f?Qn(p,f):p),qc(n),k(i)}onDragCancel({element:e,previewContext:t,text:n}){return this.boxDrag?(Object.assign(n,this.boxDrag.box),this.boxDrag=void 0,k(e),!0):(this.press=void 0,A(t),Qa(e),!0)}keepsDragOnOtherButton(){return!!this.boxDrag}getCursor(e,t,n,r){let i=sl(n.text),a=this.boxDrag?.handle??(i&&this.hitFrame(i,e,t,n,r));return a&&pl(a)}hitFrame(e,t,n,{magnifierSize:r},i){return fl(e,r,i??{x:t*r,y:n*r})}dragBox(e,t,n){let{element:r,text:i}=n,a=this.boxDrag;if(!a)return;let o={x:e-a.press.x,y:t-a.press.y},s=fi(n),{width:c=a.box.width,height:l=a.box.height}=i,u=vr(a.handle)?ml({...a.box,width:c,height:l},o,s):gl(a.box,a.handle,o,this.made??a.box,s,n.canvas??s);Object.assign(i,u),k(r)}onFinish({element:e}){return e?.endText?.(),!1}};function jl({element:e}){return e?.isPointerHeld??!1}var Ml=[1,2,4,6,8];function Nl(e,t,n,r){let i=Math.min(n.width,Math.floor(t.width/r)),a=Math.min(n.height,Math.floor(t.height/r));return{x:Pl(e.x,i,n.width),y:Pl(e.y,a,n.height),width:i,height:a}}function Pl(e,t,n){return Math.max(0,Math.min(n-t,e-Math.floor(t/2)))}function Fl(e){return{x:e.x+1,y:e.y+1}}function Il(e,t){let n=e.magnifierSize;e.magnifierSize=t,sa(e,n),t!==1&&(e.previousMagnifierSize=t)}function Ll({element:e},t){e?.dispatchEvent(new CustomEvent(`scroll-picture`,{detail:t,bubbles:!0,composed:!0}))}function Rl(e){let t=e.magnifierSize;e.magnifierSize=1,sa(e,t),e.previousMagnifierSize=4,Ll(e,{x:0,y:0})}var zl=class{onPointerHover(e,t,n){Bl(n,jl(n)?void 0:this.getFrame({x:e,y:t},n))}onPointerDown(e,t,n){if(Bl(n,void 0),n.magnifierSize!==1){Il(n,1),k(n.element);return}let r=this.getFrame({x:e,y:t},n);r&&(Ll(n,Fl(r)),Il(n,n.previousMagnifierSize),k(n.element))}onPointerUp(e,t,n){this.chooseToolBefore(n)}onDragCancel(e){return e.tool.instance===this&&this.chooseToolBefore(e),!0}chooseToolBefore(e){e.tool=e.previousEditingTool,k(e.element)}getFrame(e,{canvas:t,element:n,magnifierSize:r,previousMagnifierSize:i}){let a=n?.viewSize;if(!t||!a||r!==1)return;let{width:o,height:s}=t;return e.x>=0&&e.x<o&&e.y>=0&&e.y<s?Nl(e,a,{width:o,height:s},i):void 0}};function Bl({element:e},t){e?.dispatchEvent(new CustomEvent(`magnifier-frame`,{detail:t??null,bubbles:!0,composed:!0}))}var Vl={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`,instance:new Ic,cursor:j.cross},Hl={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new Mc,cursor:j.cross},Ul={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new Rc,cursor:`none`,size:`eraser`},Wl={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new vs,cursor:j.fill},Gl={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new ba,cursor:j.pipette},Kl={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new zl,cursor:j.magnifier},ql={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new ms,cursor:j.pencil,size:`pencil`},Jl={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new ws,cursor:j.dottedCross,size:`brush`},Yl={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new ya,size:`airbrush`,cursor:j.airbrush},Xl={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new Al,cursor:j.cross},Zl={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new zs,cursor:j.cross,size:`line-width`},Ql={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new Ns,cursor:j.cross,size:`line-width`},$l={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new Is,cursor:j.cross,size:`line-width`},eu={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new ko,cursor:j.cross,size:`line-width`},tu={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new Ls,cursor:j.cross,size:`line-width`},nu={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new Rs,cursor:j.cross,size:`line-width`},ru=[Vl,Hl,Ul,Wl,Gl,Kl,ql,Jl,Yl,Xl,Zl,Ql,$l,eu,tu,nu];function iu(e){return![Vl,Hl,Xl,Gl,Kl].includes(e)}var au=`untitled`;function ou(){return{started:0,inFlight:0,finished:0}}function su(){let e=!1,t=0;return{title:au,generation:0,saves:ou(),get dirty(){return e},set dirty(n){n&&t++,e=n},get changes(){return t}}}function cu(){return{lineWidth:1,colors:{...xa},blackAndWhite:!1,palette:[...Sa],customColors:[...wa],selectedPaletteIndex:0,previewColor:null,drawOpaque:!0,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:ql,previousEditingTool:ql,shiftKey:!1,ctrlKey:!1,boxPress:{shift:!1},selection:null,view:{statusBar:!0,textToolbar:!1,thumbnail:oa(),...ua()},document:su(),text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null}}var M=cu();function N(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var lu=new Set;function uu(){return lu.size>0}var du=class extends _{static get styles(){return o`
      :host {
        display: contents;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.showShortcuts=!1,this.highlight=-1,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e),this.pointerDownListener=e=>this.onPointerDown(e),this.resizeListener=()=>this.close(),this.addEventListener(`action-executed`,()=>this.close()),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`resize`,this.resizeListener),this.stopFollowingActivity=Pn(e=>{e!==`press`&&!w(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),lu.delete(this),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`resize`,this.resizeListener),this.stopFollowingActivity?.()}willUpdate(e){e.has(`position`)&&(this.place=this.position)}render(){let e=this.place;if(!e)return h``;let t=h`<paint-menu
      ?hideShortcuts="${!this.showShortcuts}"
      .highlighted="${this.highlight}"
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${T({position:`fixed`,left:`${e.x}px`,top:`${e.y}px`})}"
    ></paint-menu>`;return h`${Ii(this.position,t)}`}updated(e){this.position?lu.add(this):lu.delete(this),e.has(`position`)&&!this.position&&(this.previousFocus=null),this.keepOnScreen(),e.has(`position`)&&this.position&&this.takeFocus()}async takeFocus(){let{menu:e}=this;await e?.updateComplete,e?.isConnected&&(this.previousFocus=C(),e.takeFocus())}restoreFocus(){let e=this.previousFocus;this.previousFocus=null,this.menu?.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}async keepOnScreen(){let{menu:e}=this;await e?.updateComplete;let{position:t,place:n}=this;if(!e?.isConnected||!t||!n)return;let{width:r,height:i}=e.getBoundingClientRect(),a=Fc(t,{width:r,height:i},{width:window.innerWidth,height:window.innerHeight});(a.x!==n.x||a.y!==n.y)&&(this.place=a)}onKeyDown(e){this.position&&this.menu&&w(this)&&(e.preventDefault(),e.stopImmediatePropagation(),this.menu.handleKey(e)&&this.close())}onPointerDown(e){this.position&&this.menu&&!e.composedPath().includes(this.menu)&&this.close()}close(){this.position&&(this.restoreFocus(),this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`close-context-menu`,{bubbles:!0,composed:!0})))}};N([y({attribute:!1})],du.prototype,`entries`,void 0),N([y({attribute:!1})],du.prototype,`drawingContext`,void 0),N([y()],du.prototype,`label`,void 0),N([y({type:Boolean})],du.prototype,`showShortcuts`,void 0),N([y({type:Number})],du.prototype,`highlight`,void 0),N([y({attribute:!1})],du.prototype,`position`,void 0),N([b()],du.prototype,`place`,void 0),N([x(`paint-menu`)],du.prototype,`menu`,void 0),du=N([v(`paint-context-menu`)],du);var fu=e=>{let t=e.shadowRoot?.querySelector(`div.title-bar`)?.getBoundingClientRect()??new DOMRect;return{x:t.left,y:t.top,width:t.width,height:t.height}},pu=class extends _{static get styles(){return o`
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
    `}constructor(){super(),this.highlight=-1,this.opener=`pointer`,this.focusBefore=null,this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=Pn(e=>{e!==`press`&&!w(this)&&this.leave()})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.()}leave(){(this.moving||this.sizing)&&this.follow({type:`key`,key:`Escape`}),this.onMenuClosed(),this.waiting=void 0}render(){let e=this.target,t=e?this.getEntries(e):[];return h`${this.renderCatcher()}
      <paint-context-menu
        showShortcuts
        .label="${e?.caption??``}"
        .entries="${t}"
        .position="${this.menuPosition}"
        .highlight="${this.highlight}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderCatcher(){let{moving:e,sizing:t}=this;return!e&&!t?h``:h`<div
      class="catcher"
      style="${T({cursor:e?Vr(e.state):Hr(t.state)})}"
      @pointermove="${e=>this.follow({type:`move`,point:mu(e)})}"
      @pointerdown="${e=>{e.preventDefault(),this.follow({type:`press`})}}"
      @contextmenu="${e=>e.preventDefault()}"
    ></div>`}getEntries(e){return Dr(e.hasAttribute(`tool`)&&(e.hasAttribute(`sizable`)||e.hasAttribute(`bar`)),!e.closeDisabled).map(({command:t,caption:n,mnemonic:r,shortcut:i,isDefault:a})=>({caption:n,mnemonic:r,shortcut:i,isDefault:a,helpText:``,instance:{execute:()=>this.run(e,t)}}))}pressTitle(e){this.pressed=e}releaseTitle(e,t){let n=this.pressed===e;this.pressed=void 0,n&&this.open(e,t,`pointer`)}forgetPress(){this.pressed=void 0}isOpenFor(e){return!!this.menuPosition&&this.target===e}open(e,t,n){this.getRootNode().querySelector(`paint-menu-bar`)?.close(),this.waiting=void 0,this.target=e,this.opener=n,this.highlight=n===`key`?0:-1,this.focusBefore=C(),this.menuPosition={...t}}openByKey(e){this.open(e,Or(fu(e)),`key`)}handleKey(e){if(this.moving||this.sizing)return this.follow({type:`key`,key:e.key}),!0;if(this.menuPosition){if((this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`))?.handleKey(e)){let t=this.target,n=Ar(this.opener,e.key);this.onMenuClosed(),this.waiting=n?t:void 0}return!0}let t=this.waiting;if(t){let n=Nr(e.key);return this.waiting=n===`wait`?t:void 0,t.isConnected&&n===`reopen`&&this.openByKey(t),t.isConnected}return!1}endWaiting(e){e!==2&&(this.waiting=void 0)}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.highlight=-1;let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}run(e,t){if(t===`close`)e.onClose();else if(t===`move`){let t=fu(e),n={x:Math.floor(t.x+t.width/2),y:Math.floor(t.y+t.height/2)};this.moving={window:e,from:e.getPlace(),holdFrom:n,state:Fr(n)}}else this.sizing={window:e,from:e.sizer?.getBox(),state:Lr()}}follow(e){let{moving:t,sizing:n}=this;if(t){let{state:n,end:r}=Ir(t.state,e,ir(t.window)),{window:i,from:a,holdFrom:o}=t,s={x:a.x+n.hold.x-o.x,y:a.y+n.hold.y-o.y};i.setPlace(r===`restore`?a:s,!!r),this.moving=r?void 0:{...t,state:n}}else if(n){let{state:t,end:r}=Rr(n.state,e);this.resize(n,t,r),this.sizing=r?void 0:{...n,state:t}}}resize({window:e,from:t},n,r){t&&e.sizer?.setBox(r===`restore`?t:Ai(t,n.handle,n.by),!!r)}};N([b()],pu.prototype,`menuPosition`,void 0),N([b()],pu.prototype,`highlight`,void 0),N([b()],pu.prototype,`moving`,void 0),N([b()],pu.prototype,`sizing`,void 0),pu=N([v(`paint-window-title-menu`)],pu);var mu=({clientX:e,clientY:t})=>({x:e,y:t}),hu=[];function gu(e,t){let n=hu.indexOf(e);n>=0&&hu.splice(n,1),t&&hu.push(e)}var _u=new WeakMap,vu;function yu(e){let t=S(e)?.shadowRoot;if(!t)return;let n=_u.get(t);return n?.isConnected||(n=document.createElement(`paint-window-title-menu`),t.prepend(n),_u.set(t,n)),vu=n,n}function bu(){return vu?.isConnected?vu:void 0}function xu(){let e=Mn()?.shadowRoot,t=e?_u.get(e):void 0;return t?.isConnected?t:void 0}var Su;function Cu(e){Su=e}addEventListener(`keydown`,e=>{let t=xu()?.handleKey(e)??!1,n=[...hu].reverse().find(w);!t&&kr(e)&&n&&!Su?.(n)&&(yu(n)?.openByKey(n),t=!0),t&&(e.preventDefault(),e.stopImmediatePropagation())},!0),addEventListener(`pointerdown`,e=>bu()?.endWaiting(e.button),!0),addEventListener(`pointerup`,e=>{e.button===2&&bu()?.forgetPress()});function wu(e){let t=S(e??null)?.shadowRoot;return!!e&&!!t&&!!_u.get(t)?.isOpenFor(e)}function Tu(e){let t=()=>e.shadowRoot?.querySelector(`paint-window`)??void 0;return{open:()=>{let e=t();e&&yu(e)?.openByKey(e)},isOpen:()=>wu(t())}}var Eu=class extends _{constructor(...e){super(...e),this.keys=new Yn(this,{cancel:()=>this.onOK(),titleMenu:Tu(this)})}static get styles(){return o`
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
    `}async firstUpdated(e){if(super.firstUpdated(e),dn(this,e=>un(this,e)),Ct(this,`paint-button`),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return h`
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
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({attribute:!1})],Eu.prototype,`totalFreeMemory`,void 0),N([y({attribute:!1})],Eu.prototype,`freeMemoryPercentage`,void 0),Eu=N([v(`paint-dialog-about`)],Eu);var Du={inches:{width:9600,height:9600},cm:{width:3790,height:3800},pels:{width:100,height:100}};function Ou(e,t,n){if(t===`pels`)return`${e}`;let r=Du[t][n],i=Math.trunc((e*2e4+r)/(2*r)),a=Math.trunc(i/100),o=i%100;return o===0?`${a}`:`${a}.${o}`}function ku(e,t,n){let r=e.indexOf(`.`),i=r<0?0:Au(e.slice(r+1,r+3)),a=Au(e)*100+i;return Math.trunc(a*Du[t][n]/1e4)}function Au(e){let t=/^[ \t\n\v\f\r]*([+-]?)(\d*)/.exec(e),n=t?.[2]??``,r=Number(n||`0`);return t?.[1]===`-`?-r:r}function ju(e,t){return{unit:t,size:e,width:Ou(e.width,t,`width`),height:Ou(e.height,t,`height`),edited:!1}}function Mu(e,t){return{...ju(t,e.unit),edited:e.edited}}function Nu(e,t,n){return{...e,[t]:n,edited:!0}}function Pu(e){return e.edited?{width:ku(e.width,e.unit,`width`),height:ku(e.height,e.unit,`height`)}:e.size}function Fu(e,t){return t===e.unit?e:ju(Pu(e),t)}function Iu(e,t){return ju(e.size,t)}function Lu(e){return[`width`,`height`].find(t=>e[t].length>5)}function Ru(e,t){return t!==e.unit&&e.edited?Lu(e):void 0}function zu(e){return e.edited?2:1}function Bu(e){return{...e,edited:!1}}var Vu=`paint.attributesUnit`;function Hu(e=D()){try{let t=e?.getItem(Vu);if(t===`inches`||t===`cm`||t===`pels`)return t}catch{}return`pels`}function Uu(e,t=D()){try{t?.setItem(Vu,e)}catch{}}function Wu(e){return{circleLeft:1,circleTop:1,textLeft:18,textTop:Math.ceil((e-13)/2),focusLeft:17}}var Gu={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};function Ku(e,t,n){let r=Gu[e];return r===-1&&t===0||r===1&&t===n-1}function qu(e){return Math.ceil(e)+2}function P(e,t){let n=t?e.indexOf(t):-1;return h`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var F=e=>e??g;function Ju(e){return{top:1,right:1,bottom:Math.max(0,e-4-1-13),left:1}}function Yu(e,t,n,r){return e<2||t<2||e>=n-2||t>=r-2}function Xu({key:e,ctrlKey:t,altKey:n,shiftKey:r,metaKey:i}){return t&&!n&&!r&&!i&&e.toLowerCase()===`a`}function Zu(e){let{left:t,top:n,width:r,height:i}=e.currentTarget.getBoundingClientRect();return Yu(Math.floor(e.clientX-t),Math.floor(e.clientY-n),r,i)}function Qu(e){Zu(e)&&e.preventDefault()}function $u(e){e.currentTarget.toggleAttribute(`data-on-frame`,Zu(e))}function ed(e){Xu(e)&&e.preventDefault()}function td({name:e,value:t,className:n=``,label:r,disabled:i=!1,height:a=23,onInput:o}){let s=Ju(a);return h`<input
    type="text"
    class="edit-control ${n}"
    name="${e}"
    aria-label="${F(r)}"
    style="${T({height:`${a}px`,padding:`${s.top}px ${s.right}px ${s.bottom}px ${s.left}px`})}"
    .value="${t}"
    ?disabled="${i}"
    @input="${e=>o(e.target.value)}"
    @keydown="${ed}"
    @mousedown="${Qu}"
    @pointermove="${$u}"
  />`}var nd=o`
  linear-gradient(var(--button-light), var(--button-light)) right 0 top 0 /
    1px 100%,
  linear-gradient(var(--button-light), var(--button-light)) left 0 bottom 0 /
    100% 1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 100%
    1px,
  linear-gradient(var(--button-dark), var(--button-dark)) left 0 top 0 / 1px
    100%
`,rd=o`
  ${nd},
  linear-gradient(var(--button-face-light), var(--button-face-light)) right 1px
    top 0 / 1px 100%,
  linear-gradient(var(--button-face-light), var(--button-face-light)) left 0
    bottom 1px / 100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 0 top 1px /
    100% 1px,
  linear-gradient(var(--button-darker), var(--button-darker)) left 1px top 0 /
    1px 100%
`,id=o`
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
    background: ${rd}, white;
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
`,ad=(e,t)=>{let n=e._$AN;if(n===void 0)return!1;for(let e of n)e._$AO?.(t,!1),ad(e,t);return!0},od=e=>{let t,n;do{if((t=e._$AM)===void 0)break;n=t._$AN,n.delete(e),e=t}while(n?.size===0)},sd=e=>{for(let t;t=e._$AM;e=t){let n=t._$AN;if(n===void 0)t._$AN=n=new Set;else if(n.has(e))break;n.add(e),ud(t)}};function cd(e){this._$AN===void 0?this._$AM=e:(od(this),this._$AM=e,sd(this))}function ld(e,t=!1,n=0){let r=this._$AH,i=this._$AN;if(i!==void 0&&i.size!==0){if(t){if(Array.isArray(r))for(let e=n;e<r.length;e++)ad(r[e],!1),od(r[e]);else r!=null&&(ad(r,!1),od(r))}else ad(this,e)}}var ud=e=>{e.type==fr.CHILD&&(e._$AP??=ld,e._$AQ??=cd)},dd=class extends mr{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,n){super._$AT(e,t,n),sd(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(ad(this,e),od(this))}setValue(e){if(Ni(this._$Ct))this._$Ct._$AI(e,this);else{let t=[...this._$Ct._$AH];t[this._$Ci]=e,this._$Ct._$AI(t,this,0)}}disconnected(){}reconnected(){}},fd=new WeakMap,pd=pr(class extends dd{render(e){return g}update(e,[t]){let n=t!==this.G;return n&&this.G!==void 0&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),g}rt(e){if(this.isConnected||(e=void 0),typeof this.G==`function`){let t=this.ht??globalThis,n=fd.get(t);n===void 0&&(n=new WeakMap,fd.set(t,n)),n.get(this.G)!==void 0&&this.G.call(this.ht,void 0),n.set(this.G,e),e!==void 0&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return typeof this.G==`function`?fd.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),md=new WeakSet;function hd(e){e.button!==0&&e.preventDefault();let t=e.currentTarget;dt(t.getRootNode(),t)?md.add(t):md.delete(t)}function gd(e){(e.detail??0)>0&&md.has(e.currentTarget)&&e.preventDefault()}function _d(e,t){let n=e.currentTarget;if(e.key===` `){n.parentElement?.toggleAttribute(`data-space-held`,!0);return}if(t)return;let r=[...n.getRootNode().querySelectorAll(`input[type="radio"]`)].filter(e=>e.name===n.name&&!e.disabled);Ku(e.key,r.indexOf(n),r.length)&&e.preventDefault()}function vd(e){e.currentTarget.parentElement?.removeAttribute(`data-space-held`)}function yd({name:e,value:t,caption:n,mnemonic:r,checked:i,disabled:a=!1,height:o=16,className:s=``,label:c,goesRound:l=!0,onChange:u}){let d=Wu(o);return h`<label
    class="option-button ${s}"
    style="${T({height:`${o}px`,"--circle-left":`${d.circleLeft}px`,"--circle-top":`${d.circleTop}px`,"--text-left":`${d.textLeft}px`,"--text-top":`${d.textTop}px`,"--focus-left":`${d.focusLeft}px`})}"
    ><input
      type="radio"
      name="${e}"
      value="${t??``}"
      aria-label="${F(c)}"
      .checked="${i}"
      ?disabled="${a}"
      @change="${u}"
      @keydown="${e=>_d(e,l)}"
      @keyup="${e=>e.key===` `&&vd(e)}"
      @blur="${vd}"
      @mousedown="${hd}"
      @click="${gd}"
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
      ><span class="caption-text" ${pd(bd)}
        >${P(n,r)}</span
      ></span
    ></label
  >`}function bd(e){if(!e||xd.has(e))return;xd.add(e);let t=new ResizeObserver(()=>{let n=e.parentElement;e.isConnected?n&&(n.style.width=`${qu(e.getBoundingClientRect().width)}px`):t.disconnect()});t.observe(e)}var xd=new WeakSet,Sd=o`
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
`,Cd=o`
  fieldset {
    box-sizing: border-box;
    margin: 0;
    padding: 0 0 0 7px;
  }

  fieldset > legend {
    line-height: 15px;
  }
`;function wd(e){return qi(e,`Please enter no more than 5 characters.`)}var Td=class extends _{constructor(...e){super(...e),this.fields=ju({width:0,height:0},`pels`),this.color=`colors`,this.keepUnit=()=>void 0,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}],this.keys=new Yn(this,{cancel:()=>this.onCancel(),titleMenu:Tu(this),mnemonic:mt({w:()=>this.focusField(`width`),h:()=>this.focusField(`height`),i:()=>void this.chooseUnit(`inches`,!0),m:()=>void this.chooseUnit(`cm`,!0),p:()=>void this.chooseUnit(`pels`,!0),b:()=>this.chooseColor(`black-and-white`),l:()=>this.chooseColor(`colors`),d:()=>this.onDefault()}),onOtherKey:e=>this.onArrowKey(e)})}static get styles(){return o`
      ${Sd}
      ${Cd}
      ${id}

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
    `}firstUpdated(e){super.firstUpdated(e),dn(this,e=>un(this,e)),this.updateComplete.then(()=>requestAnimationFrame(()=>this.focusField(`width`)))}render(){return h` <paint-window
      caption="Attributes"
      help
      close
      @mousedown="${St}"
    >
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${P(`Width:`,`W`)}</span>
            ${this.renderField(`width`)}
            <span>${P(`Height:`,`H`)}</span>
            ${this.renderField(`height`)}
          </div>

          <fieldset>
            <legend>Units</legend>
            <div class="options">
              ${this.units.map(({value:e,label:t,mnemonic:n})=>yd({name:`unit`,value:e,caption:t,mnemonic:n,className:e,checked:this.fields.unit===e,onChange:()=>void this.chooseUnit(e)}))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            <div class="options">
              ${this.colors.map(({value:e,label:t,mnemonic:n})=>yd({name:`color`,value:e,caption:t,mnemonic:n,className:e,goesRound:!1,checked:this.color===e,onChange:()=>this.color=e}))}
            </div>
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${P(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}renderField(e){return td({name:e,value:this.fields[e],onInput:t=>this.fields=Nu(this.fields,e,t)})}async chooseUnit(e,t=!1){let n=Ru(this.fields,e);n?await this.showTooLongMessage(1,async()=>{this.fields=Iu(this.fields,e),await this.updateComplete;let t=this.getField(n);t?.focus(),t?.setSelectionRange(0,0)}):(this.fields=Fu(this.fields,e),await this.updateComplete,t&&this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus())}async showTooLongMessage(e,t){await this.keys.showMessage(async()=>{await wd(this),e===2&&await wd(this),await t()})}chooseColor(e){this.color=e,this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus()}chooseNextUnit(e,t){let n=this.units.findIndex(({value:t})=>t===e),r=this.units[n+t];n>=0&&r&&this.chooseUnit(r.value,!0)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}onArrowKey(e){let t=e.composedPath()[0],n=Gu[e.key];n&&t instanceof HTMLInputElement&&t.name===`unit`&&(e.preventDefault(),this.chooseNextUnit(t.value,n))}async onOk(){if(this.keys.showsMessage)return;let{fields:e,color:t}=this,n=Lu(e);n?(this.keepUnit(e.unit),await this.showTooLongMessage(zu(e),async()=>{this.fields=Bu(e),await this.updateComplete,this.focusField(n)})):this.dispatchEvent(new CustomEvent(`close`,{detail:{...Pu(e),unit:e.unit,color:t}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){let{width:e,height:t}=screen;this.fields=Mu(this.fields,{width:e,height:t}),this.updateComplete.then(()=>{let e=this.shadowRoot?.activeElement;e instanceof HTMLInputElement&&e.type===`text`&&e.setSelectionRange(0,0)})}};N([b()],Td.prototype,`fields`,void 0),N([b()],Td.prototype,`color`,void 0),Td=N([v(`paint-dialog-attributes`)],Td);var Ed=class extends _{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1,this.keys=new Yn(this,{cancel:()=>this.onCancel(),titleMenu:Tu(this),mnemonic:mt(Object.fromEntries(Ml.map(e=>[e.toString(),()=>this.chooseSize(e)])))})}static get styles(){return o`
      ${Sd}
      ${Cd}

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
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize,dn(this,e=>ln(this,e,cn)),Ct(this,`input[type="radio"]:checked`)}render(){return h`
      <paint-window caption="Custom Zoom" help close @mousedown="${St}">
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize*100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${Ml.map(e=>yd({name:`zoom`,value:e.toString(),caption:`${e*100}%`,mnemonic:e.toString(),className:`zoom-${e}`,goesRound:!1,checked:this.selectedMagnifierSize===e,onChange:()=>this.selectedMagnifierSize=e}))}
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
    `}chooseSize(e){this.selectedMagnifierSize=e,wt(this,`input[value="${e}"]`)}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({type:Number,attribute:!1})],Ed.prototype,`currentMagnifierSize`,void 0),N([b()],Ed.prototype,`selectedMagnifierSize`,void 0),Ed=N([v(`paint-dialog-custom-zoom`)],Ed);var Dd={width:175,height:187},Od={width:10,height:187},kd={columns:60,rows:30};function Ad(e){return Math.round(e*Dd.width/kd.columns)}function jd(e){return Math.floor(e*Dd.height/kd.rows)}function Md(){let e=[];for(let t=0;t<kd.rows;t++){let n=jd(t),r=jd(t+1)-n;for(let i=0;i<kd.columns;i++){let a=Ad(i);e.push({x:a,y:n,width:Ad(i+1)-a,height:r,color:{h:4*i,s:240-8*t,l:120}})}}return e}var Nd=[0,4,10,16,22,28,35,41,47,53,60,66,72,78,85,91,97,103,109,116,122,128,134,141,147,153,159,166,172,178,183];function Pd(){return Nd.map((e,t)=>({y:e,height:(Nd[t+1]??Od.height)-e,l:240-8*t}))}function Fd(e,t){return Math.floor((2*e+t-1)/(2*t))}function Id({h:e,s:t}){return{x:Math.round(e*Dd.width/239),y:Math.round((240-t)*186/240)}}function Ld(e){return 186-Fd(e*186,240)}function Rd(e,t){return Math.min(Math.max(e,0),t)}function zd({x:e,y:t},n){return e>=0&&t>=0&&e<n.width&&t<n.height}function Bd({x:e,y:t}){return{h:Math.round(Rd(e,174)*239/174),s:Math.round((186-Rd(t,186))*240/186)}}function Vd(e){return Math.round((186-Rd(e,186))*240/186)}function Hd(e){return e!==`matrix`}function Ud(e,t,n,r){let i=Id(r);switch(t.type){case`press`:return{x:Rd(t.point.x,174),y:Rd(t.point.y,186)};case`type`:return t.refused||t.text===``||t.field===`l`?e:t.field===`h`?{x:i.x,y:e.y}:t.field===`s`?{x:e.x,y:i.y}:i;case`cell`:return n.h===r.h&&n.s===r.s?e:i;default:return e}}var Wd={basic:6,custom:2};function Gd(e){return{x:e%8*25,y:22*Math.floor(e/8)}}function Kd(e){return e%8%2==0}function qd(e,t,n){let r=t.findIndex(t=>Ha(t,e));if(r!==-1)return{chosen:{group:`basic`,index:r},focus:{basic:r,custom:0}};let i=n.findIndex(t=>Ha(t,e));return i===-1?{chosen:{group:`basic`,index:0},focus:{basic:0,custom:0}}:{chosen:{group:`custom`,index:i},focus:{basic:0,custom:i}}}function Jd(e,t,n){let r=e%8,i=Math.floor(e/8);switch(t){case`ArrowLeft`:return r>0?e-1:e;case`ArrowRight`:return r<7?e+1:e;case`ArrowUp`:return i>0?e-8:e;case`ArrowDown`:return i<n-1?e+8:e;case`Home`:return 0;case`End`:return n*8-1;default:return}}function Yd({colors:e,palette:t,selectedPaletteIndex:n},r,i=n){return r===`menu`?{color:e.primary,well:n,slot:`primary`}:{color:t[i],well:i,slot:r===`left`?`primary`:`secondary`}}function Xd(e,{well:t,slot:n},r){e.palette[t]=r,n===`primary`?e.colors.primary=r:cc(e,r)}function Zd({r:e,g:t,b:n}){return`#${[e,t,n].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}`}function Qd(e){return e<8?e+8:(e+1)%8}var $d={h:239,s:240,l:240,r:255,g:255,b:255},I=240,ef=255,tf=160;function nf(e,t){return Math.trunc(e/t)}function rf({r:e,g:t,b:n}){let r=Math.max(e,t,n),i=Math.min(e,t,n),a=nf((r+i)*I+ef,510);if(r===i)return{h:tf,s:0,l:a};let o=r-i,s=a<=I/2?r+i:510-r-i,c=nf(o*I+nf(s,2),s),l=e=>nf((r-e)*(I/6)+nf(o,2),o),u;return u=e===r?l(n)-l(t):t===r?I/3+l(e)-l(n):160+l(t)-l(e),u<0&&(u+=I),{h:u,s:c,l:a}}function af(e,t,n){let r=n;r<0?r+=I:r>I&&(r-=I);let i=I/6;return r<i?e+nf((t-e)*r+i/2,i):r<I/2?t:r<160?e+nf((t-e)*(160-r)+i/2,i):e}function of({h:e,s:t,l:n}){if(t===0){let e=nf(n*ef,I);return{r:e,g:e,b:e}}let r=n<=I/2?nf(n*(I+t)+I/2,I):n+t-nf(n*t+I/2,I),i=2*n-r,a=e=>nf(af(i,r,e)*ef+I/2,I);return{r:a(e+I/3),g:a(e),b:a(e-I/3)}}var sf=[`h`,`s`,`l`,`r`,`g`,`b`];function cf(e,t){return e===`not-a-digit`?[0,t]:e===`too-long`?[t,t]:void 0}function lf(e){return e===`h`||e===`s`||e===`l`}function uf({h:e,s:t,l:n},{r,g:i,b:a}){return{h:`${e}`,s:`${t}`,l:`${n}`,r:`${r}`,g:`${i}`,b:`${a}`}}function df(e){let t=rf(e);return{rgb:e,hls:t,texts:uf(t,e)}}function ff(e){let t=of(e);return{rgb:t,hls:e,texts:uf(e,t)}}function pf(e,t,n){if(!/^\d*$/.test(n))return{fields:e,refused:`not-a-digit`};if(n.length>3)return{fields:e,refused:`too-long`};if(n===``)return{fields:{...e,texts:{...e.texts,[t]:``}}};let r=$d[t],i=Number(n),a=Math.min(i,r),o=i>r?`${r}`:n,s=lf(t)?ff({...e.hls,[t]:a}):df({...e.rgb,[t]:a});return{fields:{...s,texts:{...s.texts,[t]:o}}}}function mf(e,t){if(e.texts[t]!==``)return e;let n=lf(t)?e.hls[t]:e.rgb[t];return{...e,texts:{...e.texts,[t]:`${n}`}}}var hf={x:3,y:0},gf=453,_f={h:{caption:`Hue:`,mnemonic:`e`,label:`Hue`,x:324,y:202},s:{caption:`Sat:`,mnemonic:`S`,label:`Sat`,x:324,y:224},l:{caption:`Lum:`,mnemonic:`L`,label:`Lum`,x:324,y:247},r:{caption:`Red:`,mnemonic:`R`,label:`Red`,x:404,y:202},g:{caption:`Green:`,mnemonic:`G`,label:`Green`,x:404,y:224},b:{caption:`Blue:`,mnemonic:`u`,label:`Blue`,x:404,y:247}},vf=`M9,0h3v5H9zM9,15h3v5H9zM0,9h5v3H0zM15,9h5v3H15z`,yf=`M5,0V9H4V8H3V7H2V6H1V5H0V4H1V3H2V2H3V1H4V0z`;function bf(e){e.preventDefault()}function xf({r:e,g:t,b:n}){return`rgb(${e}, ${t}, ${n})`}var L=class extends _{constructor(...e){super(...e),this.color=`#000000`,this.customColors=wa,this.addTarget=0,this.fields=df({r:0,g:0,b:0}),this.expanded=!1,this.chosen={group:`basic`,index:0},this.focusCells={basic:0,custom:0},this.cross={x:0,y:0},this.keys=new Yn(this,{cancel:()=>this.onCancel(),titleMenu:Tu(this),mnemonic:e=>mt(this.getMnemonics())(e),onOtherKey:e=>this.onCellKey(e)}),this.previousFocus=null,this.onColorsEnd=e=>{e.pointerId===this.dragPointer&&(this.drag=void 0,this.dragPointer=void 0)}}static get styles(){return[id,this.dialogStyles]}static get dialogStyles(){return o`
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
       * Measured in Windows 95 Paint: the dialog is 225 by 324 pixels, its
       * area below the title bar 219 by 299. The places below are in pixels
       * of that area, whose upper left corner lay at (10, 64) of the screen.
       */
      .content {
        position: relative;
        width: 219px;
        height: 299px;
      }

      /*
       * Measured in Windows 95 Paint: expanded, the dialog is 453 pixels
       * wide; only its right edge moves.
       */
      .content.expanded {
        width: 447px;
      }

      .content > * {
        position: absolute;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Basic colors:" from (16,
       * 73) of the screen, of "Custom colors:" from (16, 238). The text
       * takes the font of the page; with the font of the application's own
       * site, its ink begins one row below the top of its box.
       */
      .label {
        left: 6px;
        white-space: nowrap;
      }

      .label.basic {
        top: 8px;
      }

      .label.custom {
        top: 173px;
      }

      /*
       * Measured in Windows 95 Paint: the frame of basic cell 0 from (19,
       * 90) of the screen, of custom cell 0 from (19, 256).
       */
      .cells {
        left: 9px;
        width: 195px;
        outline: none;
      }

      .cells.basic {
        top: 26px;
        height: 127px;
      }

      .cells.custom {
        top: 192px;
        height: 39px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: each cell has the sunken
       * frame of the edit controls, 20 by 17 pixels, and is solid in its
       * color inside, 16 by 13 pixels. In the browser's forced colors mode
       * they keep their colors (the application's own: they would lose
       * what they show).
       */
      .cell {
        position: absolute;
        box-sizing: border-box;
        width: 20px;
        height: 17px;
        border: 2px solid transparent;
        background: ${rd};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
        forced-color-adjust: none;
      }

      /*
       * Measured in Windows 95 Paint: the chosen cell has a black frame one
       * pixel outside of its sunken frame, 22 by 19 pixels. Only one cell of
       * both groups is chosen.
       */
      .cell.chosen {
        outline: 1px solid var(--button-darker);
      }

      /*
       * Measured in Windows 95 Paint at True Color: while a group of cells
       * has the focus, a dotted frame lies 3 pixels outside of the sunken
       * frame of its focused cell, 26 by 23 pixels, every other pixel 3F3F3F
       * (the face color inverted) on the face. The dots are white and invert
       * what lies under them, so they show on the face of the dark scheme
       * as well.
       */
      .focus-frame {
        position: absolute;
        display: none;
        width: 26px;
        height: 23px;
        mix-blend-mode: difference;
      }

      .cells:focus .focus-frame {
        display: block;
      }

      /*
       * Measured in Windows 95 Paint: Define Custom Colors from (16, 308) of
       * the screen, 210 by 23 pixels; OK from (16, 334) and Cancel from (88,
       * 334), 66 by 23 pixels.
       */
      paint-button {
        height: 23px;
      }

      paint-button.define {
        left: 6px;
        top: 244px;
        width: 210px;
      }

      /*
       * Measured in Windows 95 Paint: Add to Custom Colors from (238, 334)
       * of the screen, 213 by 23 pixels.
       */
      paint-button.add {
        left: 228px;
        top: 270px;
        width: 213px;
      }

      paint-button.ok,
      paint-button.cancel {
        top: 270px;
        width: 66px;
      }

      paint-button.ok {
        left: 6px;
      }

      paint-button.cancel {
        left: 78px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: expanded, the caption of
       * Define Custom Colors is grey with a white copy one pixel right and
       * down.
       */
      paint-button.define[aria-disabled] {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
        pointer-events: none;
      }

      span.mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the matrix, the bar and
       * the sample have a sunken frame of one pixel, dark grey above and
       * left, white below and right with the corners; the matrix's from
       * (238, 71) of the screen, 177 by 189 pixels, the bar's from (430,
       * 71), 12 by 189, the sample's from (238, 266), 60 by 42.
       */
      .sunken {
        box-sizing: border-box;
        border: 1px solid transparent;
        background: ${nd};
        background-repeat: no-repeat;
        background-origin: border-box;
        background-clip: border-box;
      }

      .matrix-frame {
        left: 228px;
        top: 7px;
        width: 177px;
        height: 189px;
      }

      .bar-frame {
        left: 420px;
        top: 7px;
        width: 12px;
        height: 189px;
      }

      /*
       * The colors keep their colors in the browser's forced colors mode
       * (the application's own: they would lose what they show). A drag by
       * touch chooses colors instead of scrolling the page.
       */
      .colors {
        position: relative;
        overflow: hidden;
        forced-color-adjust: none;
        touch-action: none;
      }

      .colors canvas {
        display: block;
        image-rendering: pixelated;
      }

      .colors svg {
        position: absolute;
        width: 20px;
        height: 20px;
        fill: black;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the arrow's tip lies 2
       * pixels right of the bar's colors, at x 443 of the screen.
       */
      svg.arrow {
        left: 433px;
        width: 5px;
        height: 9px;
        fill: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: both halves of the
       * sample ("Color" and "Solid") show the same solid color, exactly the
       * one of the fields, with no line between them.
       */
      .sample {
        left: 228px;
        top: 202px;
        width: 60px;
        height: 42px;
        forced-color-adjust: none;
      }

      .sample > div {
        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the ink of "Color|Solid" from (245,
       * 311) of the screen, the o of Solid underlined.
       */
      .label.sample-label {
        left: 235px;
        top: 246px;
      }

      .field-label {
        width: 60px;
        text-align: right;
        white-space: nowrap;
      }

      .edit-control.field {
        width: 27px;
      }

      .field-place > .edit-control {
        display: block;
      }
    `}connectedCallback(){super.connectedCallback(),this.previousFocus=C()}disconnectedCallback(){super.disconnectedCallback();let e=this.previousFocus;this.previousFocus=null,e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{ln(this,this.window,hf,gf),this.getGroup(`basic`)?.focus()})}willUpdate(e){if(super.willUpdate(e),e.has(`color`)){let{chosen:e,focus:t}=qd(this.color,Ca,this.customColors);this.fields=df(Da(this.color)),this.cross=Id(this.fields.hls),this.chosen=e,this.focusCells=t}}updated(e){super.updated(e),e.has(`expanded`)&&this.drawMatrix(),(e.has(`expanded`)||e.has(`fields`))&&this.drawBar()}drawMatrix(){let e=this.matrix?.getContext(`2d`);if(e)for(let{x:t,y:n,width:r,height:i,color:a}of Md())e.fillStyle=xf(of(a)),e.fillRect(t,n,r,i)}drawBar(){let e=this.bar?.getContext(`2d`);if(!e)return;let{h:t,s:n}=this.fields.hls;for(let{y:r,height:i,l:a}of Pd())e.fillStyle=xf(of({h:t,s:n,l:a})),e.fillRect(0,r,Od.width,i)}render(){return h`<paint-window
      caption="Edit Colors"
      help
      close
      @mousedown="${St}"
    >
      <div
        class="content ${this.expanded?`expanded`:``}"
        @focusout="${this.onFocusOut}"
      >
        ${this.expanded?this.renderExpanded():``}
        <span class="label basic" id="basic-label"
          >${P(`Basic colors:`,`B`)}</span
        >
        ${this.renderCells(`basic`,Ca)}
        <span class="label custom" id="custom-label"
          >${P(`Custom colors:`,`C`)}</span
        >
        ${this.renderCells(`custom`,this.customColors)}
        <paint-button
          class="define"
          tabindex="0"
          aria-disabled="${F(this.expanded?`true`:void 0)}"
          @click="${()=>this.expand()}"
          >${P(`Define Custom Colors >>`,`D`)}</paint-button
        >
        <paint-button
          class="ok"
          default-button
          tabindex="0"
          @click="${()=>this.onOk()}"
          >OK</paint-button
        >
        <paint-button
          class="cancel"
          tabindex="0"
          @click="${()=>this.onCancel()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}renderExpanded(){let{hls:e,rgb:t,texts:n}=this.fields,{cross:r}=this;return h`${sf.map(e=>h`<div
            class="field-place"
            style="${T({left:`${_f[e].x}px`,top:`${_f[e].y}px`})}"
          >
            ${td({name:e,value:n[e],className:`field`,label:_f[e].label,height:20,onInput:t=>this.onFieldInput(e,t)})}
          </div>`)}
      ${sf.map(e=>{let{caption:t,mnemonic:n,x:r,y:i}=_f[e];return h`<span
          class="label field-label"
          data-field="${e}"
          aria-hidden="true"
          style="${T({left:`${r-64}px`,top:`${i+4}px`})}"
          >${P(t,n)}</span
        >`})}
      <div class="matrix-frame sunken">
        <div
          class="colors"
          style="${T({width:`${Dd.width}px`,height:`${Dd.height}px`})}"
          @pointerdown="${e=>this.onColorsPress(e,`matrix`)}"
          @pointermove="${e=>this.onColorsMove(e,`matrix`)}"
          @pointerup="${e=>this.onColorsRelease(e,`matrix`)}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${bf}"
        >
          <canvas
            class="matrix"
            width="${Dd.width}"
            height="${Dd.height}"
          ></canvas>
          ${Hd(this.drag)?h`<svg
                  class="cross"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  style="${T({left:`${r.x-10}px`,top:`${r.y-10}px`})}"
                >
                  <path d="${vf}" />
                </svg>`:``}
        </div>
      </div>
      <div class="bar-frame sunken">
        <div
          class="colors"
          style="${T({width:`${Od.width}px`,height:`${Od.height}px`})}"
          @pointerdown="${e=>this.onColorsPress(e,`bar`)}"
          @pointermove="${e=>this.onColorsMove(e,`bar`)}"
          @pointerup="${e=>this.onColorsRelease(e,`bar`)}"
          @pointercancel="${this.onColorsEnd}"
          @lostpointercapture="${this.onColorsEnd}"
          @contextmenu="${bf}"
        >
          <canvas
            class="bar"
            width="${Od.width}"
            height="${Od.height}"
          ></canvas>
        </div>
      </div>
      <svg
        class="arrow"
        viewBox="0 0 5 9"
        aria-hidden="true"
        style="${T({top:`${8+Ld(e.l)-4}px`})}"
      >
        <path d="${yf}" />
      </svg>
      <div class="sample sunken" role="img" aria-label="${this.describe(t)}">
        <div
          style="${T({"background-color":Zd(t)})}"
        ></div>
      </div>
      <span class="label sample-label" aria-hidden="true"
        ><span class="color">Color</span
        ><span class="solid">|S<span class="mnemonic">o</span>lid</span></span
      >
      <paint-button
        class="add"
        tabindex="0"
        @click="${()=>this.addCustomColor()}"
        >${P(`Add to Custom Colors`,`A`)}</paint-button
      >`}renderCells(e,t){let n=this.focusCells[e],r=Gd(n),i=+!Kd(n);return h`<div
      class="cells ${e}"
      data-group="${e}"
      role="listbox"
      tabindex="0"
      aria-labelledby="${e}-label"
      aria-activedescendant="${e}-${n}"
      @pointerdown="${t=>this.onCellPress(t,e)}"
    >
      ${t.map((t,n)=>{let{x:r,y:i}=Gd(n),a=this.chosen.group===e&&this.chosen.index===n;return h`<div
          class="cell ${a?`chosen`:``}"
          id="${e}-${n}"
          role="option"
          aria-selected="${a}"
          aria-label="${this.describe(Da(t))}"
          data-index="${n}"
          style="${T({left:`${r}px`,top:`${i}px`,"background-color":t})}"
        ></div>`})}
      <svg
        class="focus-frame"
        viewBox="0 0 26 23"
        aria-hidden="true"
        style="${T({left:`${r.x-3}px`,top:`${r.y-3}px`})}"
      >
        <defs>
          <pattern
            id="${e}-dots"
            width="2"
            height="2"
            patternUnits="userSpaceOnUse"
            patternTransform="translate(${i} 0)"
          >
            <path fill="white" d="M0,0h1v1H0zM1,1h1v1H1z" />
          </pattern>
        </defs>
        <path
          fill="url(#${e}-dots)"
          fill-rule="evenodd"
          d="M0,0h26v23H0zM1,1v21h24V1z"
        />
      </svg>
    </div>`}describe({r:e,g:t,b:n}){return`Red ${e}, Green ${t}, Blue ${n}`}getMnemonics(){let e={b:()=>this.focusGroup(`basic`),c:()=>this.focusGroup(`custom`)};if(!this.expanded)return{...e,d:()=>this.expand()};let t=Object.fromEntries(sf.map(e=>[_f[e].mnemonic.toLowerCase(),()=>this.focusField(e)]));return{...e,...t,a:()=>this.addCustomColor(),o:()=>void 0}}async expand(){this.expanded||(this.expanded=!0,await this.updateComplete,Yt(this,this.window),this.focusField(`h`))}addCustomColor(){let e=[...this.customColors];e[this.addTarget]=Zd(this.fields.rgb),this.addTarget=Qd(this.addTarget),this.customColors=e,this.onCustomColorsChange?.(e)}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}onFieldInput(e,t){let{fields:n,refused:r}=pf(this.fields,e,t);this.moveCross({type:`type`,field:e,text:t,refused:!!r},n),this.fields=n;let i=this.getField(e),a=n.texts[e];i&&i.value!==a&&(i.value=a);let o=cf(r,a.length);o&&i?.setSelectionRange(...o)}onFocusOut(e){let t=e.target.name;t&&sf.includes(t)&&(this.fields=mf(this.fields,t))}getColorsPoint(e){let{left:t,top:n}=e.currentTarget.getBoundingClientRect();return{x:Math.floor(e.clientX-t),y:Math.floor(e.clientY-n)}}takeColorsPoint(e,t){let{hls:n}=this.fields,r=ff(e===`matrix`?{...n,...Bd(t)}:{...n,l:Vd(t.y)});this.moveCross(e===`matrix`?{type:`press`,point:t}:{type:`other`},r),this.fields=r}moveCross(e,t){this.cross=Ud(this.cross,e,this.fields.hls,t.hls)}onColorsPress(e,t){if(e.button!==0||this.dragPointer!==void 0)return;let n=this.getColorsPoint(e);zd(n,t===`matrix`?Dd:Od)&&(e.currentTarget.setPointerCapture(e.pointerId),this.drag=t,this.dragPointer=e.pointerId,this.takeColorsPoint(t,n))}onColorsMove(e,t){this.drag===t&&e.pointerId===this.dragPointer&&this.takeColorsPoint(t,this.getColorsPoint(e))}onColorsRelease(e,t){this.onColorsMove(e,t),this.onColorsEnd(e)}getGroup(e){return this.shadowRoot?.querySelector(`.cells.${e}`)}focusGroup(e){this.getGroup(e)?.focus()}choose(e,t){this.chosen={group:e,index:t},e===`custom`&&(this.addTarget=t);let n=df(Da((e===`basic`?Ca:this.customColors)[t]));this.moveCross({type:`cell`},n),this.fields=n}onCellPress(e,t){let n=e.target.closest?.(`.cell`);if(e.button!==0||!n)return;let r=Number(n.dataset.index);this.choose(t,r),this.focusCells={...this.focusCells,[t]:r},this.focusGroup(t)}onCellKey(e){let t=e.composedPath()[0]?.dataset?.group;if(!t||e.altKey||e.ctrlKey||e.metaKey)return;let n=this.focusCells[t];if(e.key===` `){e.preventDefault(),this.choose(t,n);return}let r=Jd(n,e.key,Wd[t]);r!==void 0&&(e.preventDefault(),this.focusCells={...this.focusCells,[t]:r})}onOk(){let{rgb:e}=this.fields,t=Da(this.color),n=e.r===t.r&&e.g===t.g&&e.b===t.b;this.dispatchEvent(new CustomEvent(`close`,{detail:{color:n?this.color:Zd(e)}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([y({type:String,attribute:!1})],L.prototype,`color`,void 0),N([y({attribute:!1})],L.prototype,`customColors`,void 0),N([y({attribute:!1})],L.prototype,`onCustomColorsChange`,void 0),N([b()],L.prototype,`fields`,void 0),N([b()],L.prototype,`expanded`,void 0),N([b()],L.prototype,`chosen`,void 0),N([b()],L.prototype,`focusCells`,void 0),N([x(`paint-window`)],L.prototype,`window`,void 0),N([x(`canvas.matrix`)],L.prototype,`matrix`,void 0),N([x(`canvas.bar`)],L.prototype,`bar`,void 0),N([b()],L.prototype,`drag`,void 0),N([b()],L.prototype,`cross`,void 0),L=N([v(`paint-dialog-edit-colors`)],L);var Sf=class extends _{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value,this.keys=new Yn(this,{cancel:()=>this.onCancel(),titleMenu:Tu(this),mnemonic:e=>mt({f:()=>this.chooseMode(`flip-horizontal`),v:()=>this.chooseMode(`flip-vertical`),r:()=>this.chooseMode(`rotate`),...this.selectedMode===`rotate`?{9:()=>this.chooseDegree(90),1:()=>this.chooseDegree(180),2:()=>this.chooseDegree(270)}:{}})(e)})}static get styles(){return o`
      ${Sd}
      ${Cd}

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
    `}firstUpdated(e){super.firstUpdated(e),dn(this,e=>ln(this,e,sn)),Ct(this,`input`)}render(){return h`
      <paint-window
        caption="Flip and Rotate"
        help
        close
        @mousedown="${St}"
      >
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip or rotate</legend>
              <div class="options">
                ${this.modes.map(e=>yd({name:`mode`,value:e.value,caption:e.text,mnemonic:e.mnemonic,height:15,className:e.value,goesRound:!1,checked:e.value===this.selectedMode,onChange:()=>this.selectedMode=e.value}))}
                ${this.degrees.map(e=>yd({name:`degree`,value:e.value.toString(),caption:`${e.value}°`,mnemonic:e.mnemonic,className:`degree degree-${e.value}`,checked:e.value===this.selectedDegree,disabled:this.selectedMode!==`rotate`,onChange:()=>this.selectedDegree=e.value}))}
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
    `}chooseMode(e){this.selectedMode=e,wt(this,`input[value="${e}"]`)}chooseDegree(e){this.selectedDegree=e,wt(this,`input[value="${e}"]`)}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([b()],Sf.prototype,`selectedMode`,void 0),N([b()],Sf.prototype,`selectedDegree`,void 0),Sf=N([v(`paint-dialog-flip-and-rotate`)],Sf);function Cf(e=document){let t={capture:!0},n=()=>{e.removeEventListener(`contextmenu`,r,t),e.removeEventListener(`pointerdown`,n,t)},r=e=>{e.preventDefault(),n()};e.addEventListener(`contextmenu`,r,t),e.addEventListener(`pointerdown`,n,t)}var wf=new Set([`pointerdown`,`pointerup`,`mousedown`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`]),Tf=2;function Ef(e){return(e.own?Df(e):void 0)||(e.cancelled&&!wf.has(e.type)?`pass`:`swallow`)}function Df({type:e,button:t,buttons:n,cancelled:r}){if(e===`pointerup`)return r?`finish`:`place`;if(e===`lostpointercapture`)return r?`swallow`:`finish`;if(e===`pointermove`&&n===0||e===`pointercancel`)return`finish`;if(e===`pointermove`)return r?t===Tf?`swallow`:void 0:t===0?`place-held`:t===Tf?`cancel`:`follow`}function Of({type:e,fromPointer:t,elapsed:n}){return[`click`,`auxclick`,`contextmenu`].includes(e)&&t&&n<100}var kf={above:2,height:49},Af=`paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher`,jf=58;function Mf(e){let t=e.shadowRoot?.querySelector(`div.work-area`)?.getBoundingClientRect()??new DOMRect,n=t=>e.shadowRoot?.querySelector(`paint-tool-bar.color-box.${t}`)?.getBoundingClientRect(),r=n(`bottom`)?.top??t.bottom-kf.height,i=e=>({corner:{x:e,y:t.top},room:t.height}),a=e=>({corner:{x:t.left,y:e},room:t.width});return{left:i(t.left),right:i(t.right-jf),bottom:a(r-kf.above),top:a(n(`top`)?.top??t.top)}}function Nf(e,t){return t.docked?Mf(e)[t.side].room:0}function Pf(e,t){let n=e.drawingContext.view[Wr(t)];return n.docked?{...n,offset:ri(n.side,n.offset,Nf(e,n))}:li(t,n,0,or(e))}function Ff(e,t){let n=Pf(e,t);return n.docked?n.offset:0}function If(e){return er(e)??ar}function Lf(e,t){return e.docked?e:{docked:!1,...Zn(e,t)}}function Rf(e,t){if(e.docked)return e;let{x:n,y:r}=Xn(e,t);return{docked:!1,x:Math.round(n),y:Math.round(r)}}var zf=!1;function Bf(e,t,n){let r=Pf(e,t);if(n.button!==0||n.pointerType===`touch`||!r.docked)return;let{corner:i}=Mf(e)[r.side],a=Xr(r.side,i,r.offset),o={x:n.clientX-a.x,y:n.clientY-a.y};!Vf(n)&&Qr(t,o)&&Hf(e,t,n)}function Vf(e){return e.composedPath().some(e=>e instanceof Element&&e.matches(Af))}function Hf(e,t,n){if(n.preventDefault(),n.stopPropagation(),zf)return;zf=!0,Cf();let r=Mf(e),i=If(e),a=ir(e),o={bar:t,docks:r,place:Lf(Pf(e,t),i),pointer:Cr({x:n.clientX,y:n.clientY},a)},s=document.createElement(`paint-bar-outline`);e.shadowRoot?.append(s),e.setPointerCapture?.(n.pointerId);let c=o.pointer,l=!1,u=!0,d,f=()=>{u&&(d=ei(o,c,l),s.box={...d.box,...Xn(d.box,i)},s.thin=d.docks)},p=e=>e instanceof PointerEvent&&e.pointerId===n.pointerId,ee=()=>{e.hasPointerCapture?.(n.pointerId)&&e.releasePointerCapture(n.pointerId)},m=()=>{u=!1,s.remove(),ee()},te=()=>{m(),zf=!1;for(let e of Wf)globalThis.removeEventListener(e,re,!0);globalThis.removeEventListener(`keydown`,ie,!0),globalThis.removeEventListener(`keyup`,ie,!0),globalThis.removeEventListener(`blur`,te),document.removeEventListener(`visibilitychange`,te),Uf()},ne=()=>{if(u){let n=Rf(ni(r,d),i);e.drawingContext.view[Wr(t)]=li(t,n,n.docked?r[n.side].room:0,or(e)),da(e.drawingContext.view),k(e)}m()},re=e=>{let t=e instanceof PointerEvent?e:void 0,n=Ef({type:e.type,button:t?.button??e.button??-1,buttons:t?.buttons??0,own:p(e),cancelled:!u});n!==`pass`&&(e.stopImmediatePropagation(),e.preventDefault()),n===`place`?(ne(),te()):n===`place-held`?ne():n===`finish`?te():n===`cancel`?m():n===`follow`&&t&&(c=Cr({x:t.clientX,y:t.clientY},a),f())},ie=e=>{e.type===`keydown`&&(e.stopImmediatePropagation(),e.preventDefault()),e.key===`Escape`&&e.type===`keydown`?m():e.key===`Control`&&(l=e.type===`keydown`,f())};for(let e of Wf)globalThis.addEventListener(e,re,!0);globalThis.addEventListener(`keydown`,ie,!0),globalThis.addEventListener(`keyup`,ie,!0),globalThis.addEventListener(`blur`,te),document.addEventListener(`visibilitychange`,te),f()}function Uf(){let e=[`click`,`auxclick`,`contextmenu`],t=performance.now(),n=e=>{let{detail:n=0,pointerId:r=-1}=e;Of({type:e.type,fromPointer:n>0||r>0,elapsed:performance.now()-t})&&(e.stopImmediatePropagation(),e.preventDefault())},r=()=>{clearTimeout(i);for(let t of e)globalThis.removeEventListener(t,n,!0);globalThis.removeEventListener(`pointerdown`,r,!0),globalThis.removeEventListener(`keydown`,r,!0)},i=setTimeout(r,100);for(let t of e)globalThis.addEventListener(t,n,!0);globalThis.addEventListener(`pointerdown`,r,!0),globalThis.addEventListener(`keydown`,r,!0)}var Wf=[`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`pointerover`,`pointerout`,`pointerenter`,`pointerleave`,`gotpointercapture`,`lostpointercapture`,`mousedown`,`mousemove`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`],Gf=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.bar=`toolBox`,this.resize=()=>this.requestUpdate(),this.mover={getPlace:()=>{let e=Pf(this.getHost(),this.bar);return e.docked?{x:0,y:0}:{x:e.x,y:e.y}},setPlace:({x:e,y:t},n)=>{let{view:r}=this.drawingContext;r[Wr(this.bar)]=li(this.bar,{docked:!1,x:e,y:t},0,or(this.getHost())),n&&da(r),k(this)}}}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),globalThis.addEventListener(`resize`,this.resize),this.stopHearingArea=dr(this,this.resize),this.stopHearingActivity=Ui(()=>this.requestUpdate())}disconnectedCallback(){super.disconnectedCallback(),globalThis.removeEventListener(`resize`,this.resize),this.stopHearingArea?.(),this.stopHearingActivity?.()}onPointerDown(e){e.composedPath().some(e=>e instanceof Element&&e.matches(`paint-window-title-bar-button`))||Vf(e)||(e.button===0?Hf(this.getHost(),this.bar,e):e.stopPropagation())}getHost(){return this.getRootNode().host}hide(){fa(this.drawingContext,this.bar,!1),k(this)}render(){let e=Pf(this.getHost(),this.bar),t=e.docked?{x:0,y:0}:e,{width:n,height:r}=Zr({...t,...qr[this.bar]});return h`
      <paint-window
        caption="${this.bar===`toolBox`?`Tools`:`Colors`}"
        tool
        bar
        close
        ?inactive="${!Li(+!!E(this),Bi())}"
        .mover="${this.mover}"
        style="${T({transform:`translate(${t.x}px, ${t.y}px)`,width:`${n}px`,height:`${r}px`})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @contextmenu="${e=>e.preventDefault()}"
        @close="${this.hide}"
      >
        <div class="content">
          ${this.bar===`toolBox`?h`<paint-tool-box
                  .drawingContext="${this.drawingContext}"
                ></paint-tool-box>`:h`<paint-color-box
                  .drawingContext="${this.drawingContext}"
                ></paint-color-box>`}
        </div>
      </paint-window>
    `}};N([y({type:Object})],Gf.prototype,`drawingContext`,void 0),N([y()],Gf.prototype,`bar`,void 0),Gf=N([v(`paint-dialog-floating-bar`)],Gf);var Kf={group:`stretch`,unit:`%`,smallest:1,largest:500,notANumber:`Please enter an integer.`},qf={group:`skew`,unit:`Degrees`,smallest:0,largest:89,notANumber:`Please enter a positive integer.`},Jf=[{...qf,name:`skewHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`o`,choice:`Skew horizontally`,label:`Skew horizontally, in degrees`},{...qf,name:`skewVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`e`,choice:`Skew vertically`,label:`Skew vertically, in degrees`},{...Kf,name:`stretchVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`V`,choice:`Stretch vertically`,label:`Stretch vertically, in percent`},{...Kf,name:`stretchHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`H`,choice:`Stretch horizontally`,label:`Stretch horizontally, in percent`}];function Yf(e,t){if(!/^\s*[+-]?\d+\s*$/.test(t))return e.notANumber;let n=Number(t);return n<e.smallest||n>e.largest?`Please enter an integer between ${e.smallest} and ${e.largest}.`:t.trim().startsWith(`-`)?e.notANumber:void 0}function Xf(e){let t=et(e);return Jf.find(({mnemonic:e})=>e.toLowerCase()===t)}var Zf={x:27,y:78},Qf=class extends _{constructor(...e){super(...e),this.stretchHorizontal=!0,this.skewHorizontal=!0,this.values={stretchHorizontal:`100`,stretchVertical:`100`,skewHorizontal:`0`,skewVertical:`0`},this.keys=new Yn(this,{cancel:()=>this.onCancel(),titleMenu:Tu(this),mnemonic:e=>{let t=Xf(e);return t&&(()=>this.chooseByMnemonic(t))}})}static get styles(){return o`
      ${Sd}
      ${id}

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
    `}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{ln(this,this.window,Zf),this.radios?.[0]?.focus()})}render(){return h`<paint-window
      caption="Stretch and Skew"
      help
      close
      @mousedown="${St}"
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
    </paint-window>`}renderRow(e,t){let n=Jf.find(n=>n.group===e&&n.horizontal===t),r=this.isHorizontal(e)===t;return h`
      ${yd({name:e,caption:n.caption,mnemonic:n.mnemonic,checked:r,className:n.name,label:n.choice,onChange:()=>this.choose(e,t)})}
      ${td({name:n.name,value:this.values[n.name],className:n.name,label:n.label,disabled:!r,onInput:e=>this.setValue(n.name,e)})}
      <span class="unit ${n.name}">${n.unit}</span>
    `}isHorizontal(e){return e===`stretch`?this.stretchHorizontal:this.skewHorizontal}choose(e,t){e===`stretch`?this.stretchHorizontal=t:this.skewHorizontal=t}setValue(e,t){this.values={...this.values,[e]:t}}chooseByMnemonic(e){this.choose(e.group,e.horizontal),this.updateComplete.then(()=>this.shadowRoot?.querySelectorAll(`input[name="${e.group}"]`)[+!e.horizontal]?.focus())}async onOk(){if(this.keys.showsMessage)return;for(let e of Jf){let t=Yf(e,this.values[e.name]);if(t){await this.keys.showMessage(async()=>{await qi(this,t),this.focusField(e.name)});return}}let e=e=>Number(this.values[e]);this.dispatchEvent(new CustomEvent(`close`,{detail:{stretchHorizontal:this.stretchHorizontal,percent:e(this.stretchHorizontal?`stretchHorizontal`:`stretchVertical`),skewHorizontal:this.skewHorizontal,degrees:e(this.skewHorizontal?`skewHorizontal`:`skewVertical`)}}))}focusField(e){let t=this.shadowRoot?.querySelector(`input[name="${e}"]`);t&&!t.disabled&&(t.focus(),t.select())}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};N([b()],Qf.prototype,`stretchHorizontal`,void 0),N([b()],Qf.prototype,`skewHorizontal`,void 0),N([b()],Qf.prototype,`values`,void 0),N([x(`paint-window`)],Qf.prototype,`window`,void 0),N([Qe(`input[type="radio"]`)],Qf.prototype,`radios`,void 0),Qf=N([v(`paint-dialog-stretch-skew`)],Qf);var $f=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],ep=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],tp;async function np(){return tp||Promise.resolve([...ep])}function rp(){return!tp&&`queryLocalFonts`in window&&(tp=ip(),!0)}async function ip(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}function ap(e){if(e===``)return{keep:!0};let t=/^\s*([+-]?)(\d+)/.exec(e),n=t?Number(t[2]):0;if(n===0)return{invalid:!0};let r=Math.min(n,2**53-1);return{size:t?.[1]===`-`?1:r}}var op=new WeakMap;function sp(e,t){let n=S(e);n&&op.set(n,t)}function R({text:e,element:t}){let n=e?.active?S(t):null;return n?op.get(n):void 0}var cp=`M0,0h7v1H0zM1,1h3v3H1zM5,1h3v3H5zM1,4h6v1H1zM1,5h3v3H1zM5,5h3v3H5zM0,8h7v1H0z`,lp=`M4,0h5v1H4zM5,1h2v1H5zM4,2h2v2H4zM3,4h2v2H3zM2,6h2v2H2zM0,8h5v1H0z`,up=`M0,0h3v1H0zM5,0h2v1H5zM1,1h2v4H1zM5,1h2v4H5zM1,5h6v1H1zM2,6h5v1H2zM1,8h6v1H1z`,dp=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.fonts=[],this.active=!1,this.heldOver=!1,this.pressElsewhere=e=>{let t=this.sizeField;if(!t||e.composedPath().includes(t))return;let n=t.takeText();n!==void 0&&!this.commitSize(n)&&(e.preventDefault(),e.stopImmediatePropagation())},this.fontSizes=$f.map(String)}static get styles(){return o`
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
    `}async firstUpdated(e){super.firstUpdated(e),this.placeWindow(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.addEventListener(`close`,()=>{this.drawingContext.text.showToolbar=!1,qc(this.drawingContext),k(this)}),this.addEventListener(`focusin`,()=>this.active=!0),this.renderRoot.addEventListener(`focusin`,()=>R(this.drawingContext)?.takeKeysToFontsWindow()),this.addEventListener(`focusout`,()=>{setTimeout(()=>this.active=this.matches(`:focus-within`)||wu(this.window))}),await this.loadFonts()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.window&&(this.drawingContext.text.fontsWindow={...this.window.position}),Vi(`fonts`,!1)}updated(e){super.updated(e),e.has(`active`)&&Vi(`fonts`,this.active)}focus(){this.updateComplete.then(()=>this.fontList?.focus())}placeWindow(){let{window:e}=this,t=this.drawingContext.text.fontsWindow;e&&t&&(e.position={...t},e.moveWindow())}onKeyDown(e){if(!(e.ctrlKey||e.metaKey||e.altKey)&&e.key!==`Delete`&&e.stopPropagation(),e.key===`Tab`){e.preventDefault();let{fontList:t}=this;(t&&e.composedPath().includes(t)?this.sizeField:this.fontList)?.focus()}else e.key===`Escape`&&(e.preventDefault(),this.drawingContext.element?.shadowRoot?.querySelector(`paint-text-area`)?.discardTextBox())}activate(e){e.composedPath().some(e=>e instanceof HTMLElement&&(e.localName===`paint-combo-box`||e.classList.contains(`style`)))||(e.preventDefault(),this.fontList?.focus())}updateFont(e){this.drawingContext.text.font=e,k(this)}updateSize(e){this.drawingContext.text.size=e,k(this)}commitSize(e){if(!this.drawingContext.text.active)return!0;if(E(this))return!1;let t=ap(e);return`size`in t?(this.typedSize={text:e,size:t.size},this.updateSize(t.size),!0):`keep`in t?(this.sizeField?.reset(),!0):(Ki(this,`The font size must be a numeric value.`,`warning`,`Paint`).then(()=>{this.sizeField?.reset(),R(this.drawingContext)?.selectAllWithoutKeys()}),!1)}getSizeText(){let{size:e}=this.drawingContext.text,t=this.typedSize;return t?.size===e?t.text:String(e)}press(e,t){e.preventDefault(),e.button===0&&(e.currentTarget.setPointerCapture?.(e.pointerId),this.held=t,this.heldOver=!0,this.fontList?.focus())}moveHeld(e){if(this.held){let{left:t,right:n,top:r,bottom:i}=e.currentTarget.getBoundingClientRect(),{clientX:a,clientY:o}=e;this.heldOver=a>=t&&a<n&&o>=r&&o<i}}release(e){this.held===e&&(this.heldOver&&(this.drawingContext.text[e]=!this.drawingContext.text[e],k(this)),this.held=void 0)}render(){if(!this.drawingContext.view.textToolbar)return h``;let{font:e}=this.drawingContext.text;return h`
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
          ${this.renderStyle(`bold`,8,cp)}
          ${this.renderStyle(`italic`,9,lp)}
          ${this.renderStyle(`underline`,7,up)}
        </div>
      </paint-window>
    `}renderStyle(e,t,n){let r=this.held===e&&this.heldOver;return h`<div
      class="style ${e} ${this.drawingContext.text[e]&&!r?`on`:``} ${r?`pressed`:``}"
      @pointerdown="${t=>this.press(t,e)}"
      @pointermove="${this.moveHeld}"
      @pointerup="${()=>this.release(e)}"
      @pointercancel="${()=>this.held=void 0}"
    >
      <svg viewBox="0 0 ${t} 9" width="${t}" height="9">
        <path d="${n}" />
      </svg>
    </div>`}async onFontListPress(){rp()&&await this.loadFonts()}async loadFonts(){let e=await np().catch(()=>[]);e.length>0&&(this.fonts=[...e].sort((e,t)=>e.localeCompare(t)))}};N([y({type:Object})],dp.prototype,`drawingContext`,void 0),N([b()],dp.prototype,`fonts`,void 0),N([b()],dp.prototype,`active`,void 0),N([b()],dp.prototype,`held`,void 0),N([b()],dp.prototype,`heldOver`,void 0),N([b()],dp.prototype,`typedSize`,void 0),N([x(`paint-window`)],dp.prototype,`window`,void 0),N([x(`paint-combo-box.font-list`)],dp.prototype,`fontList`,void 0),N([x(`paint-combo-box.font-sizes`)],dp.prototype,`sizeField`,void 0),dp=N([v(`paint-dialog-text-toolbar`)],dp);function fp(e){let{tool:t,selection:n}=e;return t!==Hl&&t!==Vl||!jl(e)||!!n}var pp=class{canExecute({magnifierSize:e}){return e!==1}isChecked(e){return ia(e)}execute(e){aa(e,!ia(e)),k(e.element)}},mp=[{caption:`Thumbnail`,helpText:`Shows or hides the thumbnail.`,instance:new pp}],hp=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.active=!1,this.size={...mi},this.cursor=``,this.fitToPage=()=>{let{window:e}=this;if(!e)return;let t=Ti(e.position,this.places),{x:n,y:r}=wi({...t,...this.size},or(this));this.places={own:t,shown:{x:n,y:r}},this.place({x:n,y:r,...this.size})},this.frame=0,this.face=``,this.colorScheme=globalThis.matchMedia?.(`(prefers-color-scheme: dark)`),this.readFace=()=>{this.face=getComputedStyle(this).getPropertyValue(`--button-face`)},this.pressElsewhere=e=>{let{window:t}=this,n=e.composedPath(),r=n.some(e=>e instanceof Element&&e.localName===`paint-window-title-menu`);t&&!n.includes(t)&&!r&&(this.active=!1)},this.sizer={getBox:()=>({...this.window?.position??{x:0,y:0},...this.size}),setBox:(e,t)=>{this.place(e),t&&this.keepPlace()}}}static get styles(){return o`
      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        /*
         * A finger moves the window by its title and sizes it by its frame
         * in every direction, see onPointerDown(): nothing in it scrolls.
         */
        touch-action: none;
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
    `}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.readFace(),this.colorScheme?.addEventListener(`change`,this.readFace),globalThis.addEventListener(`resize`,this.fitToPage),this.stopHearingArea=dr(this,this.fitToPage),this.frame=requestAnimationFrame(()=>this.draw())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.colorScheme?.removeEventListener(`change`,this.readFace),globalThis.removeEventListener(`resize`,this.fitToPage),this.stopHearingArea?.(),cancelAnimationFrame(this.frame),this.keepPlace(),Vi(`thumbnail`,!1)}updated(e){super.updated(e),e.has(`active`)&&Vi(`thumbnail`,this.active)}firstUpdated(e){super.firstUpdated(e);let t=this.drawingContext.view.thumbnailWindow,n=Ci(t,this.getPicturePlace(),or(this));this.places=t?{own:{x:t.x,y:t.y},shown:{x:n.x,y:n.y}}:void 0,this.place(n)}getFrame(){let e=S(this);return(e&&er(e))??ar}getPicturePlace(){let e=this.drawingContext.element?.shadowRoot?.querySelector(`.scroll-container`)?.getBoundingClientRect(),t=Xn({x:e?.left??0,y:e?.top??0},this.getFrame());return{x:t.x+3,y:t.y+3}}place({x:e,y:t,width:n,height:r}){this.window&&(this.window.position={x:e,y:t}),this.size={width:n,height:r},this.requestUpdate()}keepPlace(){let e=this.window?.position;e&&this.size.width>0&&(this.drawingContext.view.thumbnailWindow={...Ti(e,this.places),...this.size})}draw(){this.frame=requestAnimationFrame(()=>this.draw());let{view:e}=this,t=e?.getContext(`2d`),{canvas:n,previewCanvas:r}=this.drawingContext;if(!e||!t||!n)return;let{source:i,target:a}=bi(ui(this.drawingContext),{width:n.width,height:n.height},{width:e.width,height:e.height});t.fillStyle=this.face,t.fillRect(0,0,e.width,e.height);let o=fp(this.drawingContext)?[n,r]:[n];for(let e of o)e&&t.drawImage(e,i.x,i.y,i.width,i.height,a.x,a.y,i.width,i.height)}hide(){aa(this.drawingContext,!1),k(this)}getPointInWindow({clientX:e,clientY:t}){let n=this.window?.getBoundingClientRect();return{x:e-(n?.left??0),y:t-(n?.top??0)}}onPointerDown(e){if(this.active=!0,e.button!==0){e.stopPropagation();return}let t=Ei(this.getPointInWindow(e),this.size);t&&this.window&&(e.preventDefault(),this.window.setPointerCapture?.(e.pointerId),this.resize={handle:t,start:{x:e.clientX,y:e.clientY},box:{...this.window.position,...this.size}})}onPointerMove(e){let{resize:t}=this;if(t){this.place(Ai(t.box,t.handle,{x:e.clientX-t.start.x,y:e.clientY-t.start.y}));return}let n=Ei(this.getPointInWindow(e),this.size);this.cursor=n?br(n):``}endResize(){this.resize&&(this.resize=void 0,this.keepPlace())}onContextMenu(e){e.preventDefault();let{edge:t}=this;t&&e.composedPath().includes(t)&&(this.menuPosition={x:e.clientX,y:e.clientY})}render(){let{width:e,height:t}=this.size,n=yi(this.size),r=this.window?.position;return h`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?inactive="${!this.active}"
        .sizer="${this.sizer}"
        style="${T({transform:r&&`translate(${r.x}px, ${r.y}px)`,width:`${e}px`,height:`${t}px`,cursor:this.cursor})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.endResize}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content"
          style="${T({width:`${n.width+4}px`,height:`${n.height+5}px`})}"
        >
          <div class="edge">
            <canvas width="${n.width}" height="${n.height}"></canvas>
          </div>
        </div>
      </paint-window>
      <paint-context-menu
        label="Thumbnail"
        .entries="${mp}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>
    `}};N([y({type:Object})],hp.prototype,`drawingContext`,void 0),N([b()],hp.prototype,`active`,void 0),N([b()],hp.prototype,`size`,void 0),N([b()],hp.prototype,`cursor`,void 0),N([b()],hp.prototype,`menuPosition`,void 0),N([x(`paint-window`)],hp.prototype,`window`,void 0),N([x(`canvas`)],hp.prototype,`view`,void 0),N([x(`.edge`)],hp.prototype,`edge`,void 0),hp=N([v(`paint-dialog-thumbnail`)],hp);var gp={y:`yes`,n:`no`};function _p(e,t){if(t===`ok`||e.ctrlKey||e.metaKey)return;let n=et(e);return n?gp[n]:void 0}function vp(e,t,n,r){let i=Gu[e.key];if(!i)return;if(e.altKey)return{};let a=r&&t.includes(n);return{focus:$e(t,n,i),press:a?n:void 0}}var yp=Ae`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#000000"
    d="M7 0h2v1h-2zM5 1h2v1h-2zM9 1h1v1h-1zM3 2h2v1h-2zM10 2h1v1h-1zM1 3h2v1h-2zM11 3h1v1h-1zM0 4h1v1h-1zM12 4h1v1h-1zM0 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM14 7h2v1h-2zM0 8h1v1h-1zM12 8h2v1h-2zM1 9h1v1h-1zM10 9h2v1h-2zM2 10h1v1h-1zM8 10h2v1h-2zM14 10h2v1h-2zM3 11h1v1h-1zM7 11h1v1h-1zM13 11h2v1h-2zM4 12h1v1h-1zM7 12h1v1h-1zM11 12h2v1h-2zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h2v1h-2zM6 14h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M7 1h2v1h-2zM5 2h5v1h-5zM3 3h8v1h-8zM2 4h10v1h-10zM1 5h1v1h-1zM3 5h10v1h-10zM1 6h2v1h-2zM4 6h10v1h-10zM1 7h3v1h-3zM5 7h9v1h-9zM1 8h4v1h-4zM6 8h6v1h-6zM2 9h4v1h-4zM7 9h3v1h-3zM3 10h4v1h-4zM4 11h3v1h-3zM5 12h2v1h-2zM6 13h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M1 4h1v1h-1zM2 5h1v1h-1zM3 6h1v1h-1zM4 7h1v1h-1zM5 8h1v1h-1zM6 9h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#808080"
    d="M14 8h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM10 10h1v1h-1zM8 11h1v1h-1zM8 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1z"
  />
</svg>`,bp=Ae`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M3 0h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM5 2h1v1h-1zM10 2h3v1h-3zM5 3h1v1h-1zM8 3h2v1h-2zM12 3h1v1h-1zM6 4h2v1h-2zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M3 1h1v1h-1zM4 2h1v1h-1zM5 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM10 12h2v1h-2z"
  />
  <path
    fill="#000000"
    d="M1 2h1v1h-1zM1 3h1v1h-1zM1 4h1v1h-1zM13 4h2v1h-2zM1 5h1v1h-1zM6 5h1v1h-1zM15 5h1v1h-1zM1 6h1v1h-1zM6 6h1v1h-1zM15 6h1v1h-1zM1 7h1v1h-1zM6 7h1v1h-1zM15 7h1v1h-1zM1 8h1v1h-1zM6 8h1v1h-1zM15 8h1v1h-1zM1 9h1v1h-1zM6 9h1v1h-1zM15 9h1v1h-1zM1 10h1v1h-1zM6 10h1v1h-1zM15 10h1v1h-1zM2 11h1v1h-1zM6 11h1v1h-1zM10 11h3v1h-3zM15 11h1v1h-1zM3 12h1v1h-1zM6 12h3v1h-3zM15 12h1v1h-1zM3 13h1v1h-1zM5 13h2v1h-2zM15 13h1v1h-1zM3 14h1v1h-1zM7 14h9v1h-9zM4 15h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM14 5h1v1h-1zM2 6h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM14 9h1v1h-1zM2 10h2v1h-2zM14 10h1v1h-1zM3 11h2v1h-2zM14 11h1v1h-1zM4 12h1v1h-1zM14 12h1v1h-1zM4 13h1v1h-1zM7 13h8v1h-8zM4 14h3v1h-3z"
  />
  <path
    fill="#ffffff"
    d="M3 2h1v1h-1zM3 3h2v1h-2zM10 3h2v1h-2zM3 4h2v1h-2zM8 4h3v1h-3zM3 5h3v1h-3zM8 5h1v1h-1zM10 5h2v1h-2zM13 5h1v1h-1zM3 6h3v1h-3zM8 6h3v1h-3zM13 6h1v1h-1zM3 7h3v1h-3zM8 7h1v1h-1zM10 7h2v1h-2zM13 7h1v1h-1zM3 8h3v1h-3zM8 8h3v1h-3zM13 8h1v1h-1zM3 9h3v1h-3zM8 9h1v1h-1zM10 9h2v1h-2zM13 9h1v1h-1zM4 10h2v1h-2zM8 10h3v1h-3zM13 10h1v1h-1zM5 11h1v1h-1zM8 11h1v1h-1zM13 11h1v1h-1zM5 12h1v1h-1zM12 12h2v1h-2z"
  />
  <path
    fill="#ffff00"
    d="M11 4h1v1h-1zM9 5h1v1h-1zM11 6h1v1h-1zM9 7h1v1h-1zM11 8h1v1h-1zM9 9h1v1h-1zM11 10h1v1h-1z"
  />
</svg>`,xp=Ae`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M0 0h10v1h-10zM0 1h1v1h-1zM9 1h2v1h-2zM0 2h1v1h-1zM0 3h1v1h-1zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1zM0 9h1v1h-1zM0 10h1v1h-1zM0 11h1v1h-1zM0 12h1v1h-1zM0 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M1 1h3v1h-3zM5 1h3v1h-3zM1 2h1v1h-1zM3 2h3v1h-3zM7 2h2v1h-2zM1 3h3v1h-3zM9 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM1 5h2v1h-2zM5 5h2v1h-2zM9 5h1v1h-1zM1 6h1v1h-1zM3 6h3v1h-3zM9 6h1v1h-1zM1 7h3v1h-3zM5 7h1v1h-1zM9 7h1v1h-1zM1 8h1v1h-1zM3 8h2v1h-2zM7 8h3v1h-3zM1 9h3v1h-3zM5 9h3v1h-3zM9 9h1v1h-1zM1 10h1v1h-1zM3 10h2v1h-2zM7 10h3v1h-3zM1 11h3v1h-3zM7 11h1v1h-1zM9 11h1v1h-1zM1 12h1v1h-1zM3 12h3v1h-3zM7 12h3v1h-3z"
  />
  <path
    fill="#ffff00"
    d="M4 1h1v1h-1zM8 1h1v1h-1zM2 2h1v1h-1zM6 2h1v1h-1zM8 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM4 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM4 9h1v1h-1zM8 9h1v1h-1zM2 10h1v1h-1zM4 11h1v1h-1zM8 11h1v1h-1zM2 12h1v1h-1zM6 12h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M9 2h3v1h-3zM11 3h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM11 7h1v1h-1zM11 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM11 11h1v1h-1zM11 12h1v1h-1zM11 13h1v1h-1zM0 14h12v1h-12z"
  />
  <path
    fill="#0000ff"
    d="M4 3h4v1h-4zM3 4h2v1h-2zM7 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM7 6h2v1h-2zM6 7h2v1h-2zM5 8h2v1h-2zM5 10h2v1h-2zM5 11h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M10 3h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM10 9h1v1h-1zM10 10h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM1 13h10v1h-10z"
  />
</svg>`,Sp=Ae`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M2 0h10v1h-10zM2 1h1v1h-1zM11 1h2v1h-2zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 11h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM2 14h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M3 1h3v1h-3zM7 1h3v1h-3zM3 2h1v1h-1zM5 2h3v1h-3zM9 2h2v1h-2zM3 3h3v1h-3zM7 3h3v1h-3zM11 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM11 5h1v1h-1zM3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM3 7h3v1h-3zM7 7h2v1h-2zM11 7h1v1h-1zM3 8h1v1h-1zM5 8h3v1h-3zM10 8h2v1h-2zM3 9h3v1h-3zM9 9h1v1h-1zM11 9h1v1h-1zM3 10h1v1h-1zM5 10h3v1h-3zM9 10h3v1h-3zM3 11h3v1h-3zM9 11h1v1h-1zM11 11h1v1h-1zM3 12h1v1h-1zM5 12h2v1h-2zM9 12h3v1h-3zM3 13h3v1h-3zM7 13h3v1h-3zM11 13h1v1h-1z"
  />
  <path
    fill="#ffff00"
    d="M6 1h1v1h-1zM10 1h1v1h-1zM4 2h1v1h-1zM8 2h1v1h-1zM6 3h1v1h-1zM10 3h1v1h-1zM4 4h1v1h-1zM4 6h1v1h-1zM8 6h1v1h-1zM6 7h1v1h-1zM4 8h1v1h-1zM6 9h1v1h-1zM10 9h1v1h-1zM4 10h1v1h-1zM8 10h1v1h-1zM6 11h1v1h-1zM10 11h1v1h-1zM4 12h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M11 2h3v1h-3zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM13 14h1v1h-1zM2 15h12v1h-12z"
  />
  <path
    fill="#c0c0c0"
    d="M12 3h1v1h-1zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM12 11h1v1h-1zM12 12h1v1h-1zM12 13h1v1h-1zM3 14h10v1h-10z"
  />
  <path
    fill="#0000ff"
    d="M6 4h4v1h-4zM5 5h2v1h-2zM9 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM9 7h2v1h-2zM8 8h2v1h-2zM7 9h2v1h-2zM7 11h2v1h-2zM7 12h2v1h-2z"
  />
</svg>`,Cp=Ae`<svg
  class="icon"
  width="32"
  height="32"
  viewBox="0 0 32 32"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M12 0h8v1h-8zM9 1h3v1h-3zM20 1h3v1h-3zM7 2h2v1h-2zM23 2h2v1h-2zM6 3h1v1h-1zM25 3h1v1h-1zM5 4h1v1h-1zM4 5h1v1h-1zM3 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM30 8h1v1h-1zM1 9h1v1h-1zM31 9h1v1h-1zM1 10h1v1h-1zM31 10h1v1h-1zM1 11h1v1h-1zM31 11h1v1h-1zM1 12h1v1h-1zM31 12h1v1h-1zM1 13h1v1h-1zM31 13h1v1h-1zM1 14h1v1h-1zM31 14h1v1h-1zM1 15h1v1h-1zM31 15h1v1h-1zM2 16h1v1h-1zM30 16h2v1h-2zM2 17h1v1h-1zM30 17h2v1h-2zM3 18h1v1h-1zM29 18h3v1h-3zM28 19h4v1h-4zM27 20h4v1h-4zM26 21h4v1h-4zM25 22h4v1h-4zM8 23h1v1h-1zM23 23h5v1h-5zM9 24h3v1h-3zM20 24h7v1h-7zM11 25h4v1h-4zM20 25h5v1h-5zM14 26h1v1h-1zM20 26h2v1h-2zM20 27h2v1h-2zM20 28h2v1h-2zM20 29h2v1h-2zM19 30h3v1h-3zM20 31h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M12 1h1v1h-1zM19 1h1v1h-1zM9 2h1v1h-1zM22 2h1v1h-1zM7 3h1v1h-1zM24 3h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM3 7h1v1h-1zM13 7h1v1h-1zM18 7h1v1h-1zM28 7h1v1h-1zM2 9h1v1h-1zM29 9h1v1h-1zM2 15h1v1h-1zM29 15h1v1h-1zM3 17h1v1h-1zM28 17h1v1h-1zM7 21h1v1h-1zM24 21h1v1h-1zM9 22h1v1h-1zM22 22h1v1h-1zM12 23h1v1h-1zM19 23h1v1h-1zM15 24h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 1h6v1h-6zM10 2h12v1h-12zM8 3h16v1h-16zM6 4h7v1h-7zM19 4h7v1h-7zM5 5h8v1h-8zM19 5h8v1h-8zM4 6h9v1h-9zM19 6h9v1h-9zM4 7h9v1h-9zM19 7h9v1h-9zM3 8h26v1h-26zM3 9h26v1h-26zM2 10h10v1h-10zM19 10h11v1h-11zM2 11h12v1h-12zM19 11h11v1h-11zM2 12h12v1h-12zM19 12h11v1h-11zM2 13h12v1h-12zM19 13h11v1h-11zM2 14h12v1h-12zM19 14h11v1h-11zM3 15h11v1h-11zM19 15h10v1h-10zM3 16h11v1h-11zM19 16h10v1h-10zM4 17h10v1h-10zM19 17h9v1h-9zM4 18h8v1h-8zM21 18h7v1h-7zM5 19h22v1h-22zM6 20h20v1h-20zM8 21h16v1h-16zM10 22h12v1h-12zM13 23h6v1h-6zM16 24h3v1h-3zM16 25h3v1h-3zM16 26h3v1h-3zM17 27h2v1h-2zM18 28h1v1h-1z"
  />
  <path
    fill="#0000ff"
    d="M14 4h4v1h-4zM13 5h6v1h-6zM13 6h6v1h-6zM14 7h4v1h-4zM12 10h7v1h-7zM14 11h5v1h-5zM14 12h5v1h-5zM14 13h5v1h-5zM14 14h5v1h-5zM14 15h5v1h-5zM14 16h5v1h-5zM14 17h5v1h-5zM12 18h9v1h-9z"
  />
  <path
    fill="#000000"
    d="M26 4h1v1h-1zM27 5h1v1h-1zM28 6h1v1h-1zM29 7h1v1h-1zM29 8h1v1h-1zM30 9h1v1h-1zM30 10h1v1h-1zM30 11h1v1h-1zM30 12h1v1h-1zM30 13h1v1h-1zM30 14h1v1h-1zM30 15h1v1h-1zM29 16h1v1h-1zM29 17h1v1h-1zM28 18h1v1h-1zM4 19h1v1h-1zM27 19h1v1h-1zM5 20h1v1h-1zM26 20h1v1h-1zM6 21h1v1h-1zM25 21h1v1h-1zM7 22h2v1h-2zM23 22h2v1h-2zM9 23h3v1h-3zM20 23h3v1h-3zM12 24h3v1h-3zM19 24h1v1h-1zM15 25h1v1h-1zM19 25h1v1h-1zM15 26h1v1h-1zM19 26h1v1h-1zM16 27h1v1h-1zM19 27h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM18 29h2v1h-2z"
  />
</svg>`,wp=class extends _{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`,this.closeDisabled=!1,this.previousFocus=null,this.keys=new Yn(this,{cancel:()=>{this.layout!==`yes-no`&&this.onClose(this.layout===`ok`?`ok`:`cancel`)},cancels:()=>this.layout!==`yes-no`,mnemonic:e=>{let t=_p(e,this.layout);return t&&(()=>this.onClose(t))},onOtherKey:e=>this.onArrowKey(e),waitsAfterAlt:!1})}static get styles(){return o`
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

      paint-window img.icon,
      paint-window svg.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
      }

      /*
       * Measured in Windows 95 Paint, in the help's message: the information
       * icon 11 pixels from the frame's inner edge, the text 60.
       */
      paint-window svg.icon {
        margin-left: -1px;
        margin-right: 18px;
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
    `}onArrowKey(e){let t=this.shadowRoot,n=vp(e,[...t?.querySelectorAll(`paint-button`)??[]],t?.activeElement,ut(t)!==void 0);n&&(e.preventDefault(),e.stopImmediatePropagation(),n.focus?.focus(),n.press?.click())}connectedCallback(){super.connectedCallback(),this.previousFocus=C()}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{un(this,this.window,this.over),this.shadowRoot?.querySelector(`paint-button`)?.focus()})}onWindowClose(e){e.stopPropagation(),this.closeDisabled||this.onClose()}render(){return h`
      <paint-window
        caption="${this.title}"
        close
        ?closeDisabled="${this.closeDisabled}"
        style="${T(this.width?{width:`${this.width}px`,"max-width":`none`}:{})}"
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
        @mousedown="${St}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?h` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:this.icon===`information`?Cp:h``}getDialogLayout(){if(this.layout===`ok`)return h` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;let e=h`
      <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
        >${P(`Yes`,`Y`)}
      </paint-button>
      <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
        >${P(`No`,`N`)}
      </paint-button>
    `;if(this.layout===`yes-no`)return e;if(this.layout===`yes-no-cancel`)return h`
        ${e}
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){let t=this.previousFocus;this.dispatchEvent(new CustomEvent(`close`,{detail:e})),t instanceof HTMLElement&&t.isConnected&&t.focus()}};N([y({type:String})],wp.prototype,`prompt`,void 0),N([y({type:String})],wp.prototype,`title`,void 0),N([y({type:String})],wp.prototype,`icon`,void 0),N([y({type:String})],wp.prototype,`layout`,void 0),N([y({type:Boolean})],wp.prototype,`closeDisabled`,void 0),N([y({type:Number})],wp.prototype,`width`,void 0),N([y({attribute:!1})],wp.prototype,`over`,void 0),N([x(`paint-window`)],wp.prototype,`window`,void 0),wp=N([v(`paint-dialog-message-box`)],wp);var Tp=250,Ep=296,Dp={minWidth:244,sides:30,lineHeight:15,rest:15,textLeft:20},Op=2,kp=10;function Ap(e){if(!e.length)return;let t=Math.min(...e.map(({x:e})=>e)),n=Math.min(...e.map(({y:e})=>e)),r=Math.max(...e.map(({x:e,width:t})=>e+t)),i=Math.max(...e.map(({y:e,height:t})=>e+t));return{x:t,y:n,width:r-t,height:i-n}}function jp(e,t,n){return e===void 0?void 0:t.find(({elements:t})=>t.some(t=>n(t,e)))}function Mp(e,t,n){let r=[],i=``;return e.forEach(e=>{let a=i?`${i} ${e}`:e;i&&t(a)>n?(r.push(i),i=e):i=a}),r.push(i),r}function Np(e,t){let n=e.split(/\s+/).filter(Boolean).join(` `),r=t(n);return r<=Tp?[n]:Mp(n.split(` `),t,r<=Ep?Tp:Ep)}function Pp(e){return Math.max(Dp.lineHeight,Math.ceil(e)+3)}function Fp(e,t){let n=Math.ceil(Math.max(0,...e));return{width:Math.max(Dp.minWidth,n+Dp.sides),height:Dp.rest+t*e.length}}function Ip(e,{width:t,height:n},r){let i=t+6,a=n+6,o=e.x-Math.floor(i/2),s=Math.max(Op,Math.min(o,r.width-Op-i)),c=e.y+kp;return{x:s,y:c+a>r.height-Op?e.y-kp-a:c}}var Lp=e=>e===`part`||e===`field`;function Rp(e,t){if(t.type===`key`)return Up(e,t);let{type:n,button:r,target:i}=t;return e===`shown`?n===`press`?{...Rp(`idle`,t),hide:!0}:{state:e,swallow:!1}:e===`held`?n!==`release`||r!==`left`?{state:e,swallow:!1}:{state:i===`help-button`?`question`:`idle`,swallow:!1}:r===`right`?Bp(e,n,i):e===`idle`?{state:n===`press`&&i===`help-button`?`held`:`idle`,swallow:!1}:Vp(n,i)}function zp(e){return!!Rp(`idle`,e).keepFocus}function Bp(e,t,n){let r=e===`question`;return t===`press`&&r&&n===`title-bar`?{state:`idle`,titleMenu:!0,swallow:!0}:t===`press`?n===`part`&&!r?{state:e,keepFocus:!0,swallow:!1}:{state:e,swallow:r}:n===`part`||r&&n===`field`?{state:e,menu:!0,swallow:!0}:{state:e,swallow:r}}function Vp(e,t){return e===`release`||t===`help-button`?{state:`question`,swallow:!0}:t===`close-button`?{state:`idle`,close:!0,swallow:!0}:Lp(t)?{state:`shown`,show:`pressed`,swallow:!0}:{state:`idle`,swallow:!0}}var Hp=new Set([`Control`,`Shift`,`Alt`,`Meta`]);function Up(e,{key:t,shiftKey:n,ctrlKey:r,inField:i}){return e===`shown`?Hp.has(t)?{state:e,swallow:!1}:{state:`idle`,hide:!0,swallow:!0}:e===`question`?t===`F1`?{state:`shown`,show:`focused`,swallow:!0}:{state:t===`Escape`?`idle`:`question`,swallow:!0}:t===`F1`&&(n||r)?{state:`shown`,show:`focused`,swallow:!0}:Wp(t,n)&&!i?{state:e,menu:`focused`,swallow:!0}:{state:e,swallow:!1}}function Wp(e,t){return e===`ContextMenu`||e===`F10`&&t}function Gp(e,t,n){return e===`F10`&&t?`waits`:e===`ContextMenu`||e===`Enter`&&!n?`nothing`:`menu`}function Kp(e){return e.tagName===`A`||e.tagName===`INPUT`&&e.type===`text`&&!e.disabled}var qp={"common-ok":`Uses what is set in this dialog.`,"common-cancel":`Leaves everything as it was before the dialog opened.`,"common-group":`These choices are explained one by one: use the question mark in the title bar on the one you want to know about.`,"attributes-width":`Sets how wide the picture is, in the chosen unit.`,"attributes-height":`Sets how high the picture is, in the chosen unit.`,"attributes-inches":`Shows the width and the height of the picture in inches.`,"attributes-cm":`Shows the width and the height of the picture in centimeters.`,"attributes-pels":`Shows the width and the height of the picture in pixels.`,"attributes-black-and-white":`Makes a picture with only black and white. Colors that are in the picture are turned into black or white.`,"attributes-colors":`Makes a picture that can have colors.`,"attributes-default":`Enters the size of the screen as the width and the height of the picture.`,"stretch-skew-stretch-horizontal":`Makes the picture or the selection wider or narrower: 100 percent keeps its width, 1 to 99 narrow it, 101 to 500 widen it.`,"stretch-skew-stretch-vertical":`Makes the picture or the selection taller or shorter: 100 percent keeps its height, 1 to 99 shorten it, 101 to 500 heighten it.`,"stretch-skew-skew-horizontal":`Slants the picture or the selection sideways by 0 to 89 degrees. With 0 it stays as it is.`,"stretch-skew-skew-vertical":`Slants the picture or the selection up or down by 0 to 89 degrees. With 0 it stays as it is.`,"flip-rotate-flip-horizontal":`Swaps the left and the right side of the picture or the selection.`,"flip-rotate-flip-vertical":`Swaps the top and the bottom of the picture or the selection.`,"flip-rotate-rotate":`Turns the picture or the selection by 90, 180 or 270 degrees, as chosen below.`,"custom-zoom-current":`The zoom the picture is shown at now, in percent.`,"custom-zoom-zoom-to":`The zoom, in percent, the picture is to be shown at.`,"edit-colors-basic":`A choice of ready-made colors. Click one to take it as the new color.`,"edit-colors-custom":`Colors mixed and kept here earlier. Click one to take it as the new color. Add to Custom Colors fills these boxes.`,"edit-colors-define":`Widens the dialog with the controls for mixing a color of your own.`,"edit-colors-matrix":`Sets the hue of the color, from left to right, and its saturation, from the bottom up, where it is clicked or dragged.`,"edit-colors-luminosity":`Sets how light the color is, lighter toward the top and darker toward the bottom, where it is clicked or dragged.`,"edit-colors-sample":`Shows the color as it is set at the moment.`,"edit-colors-hue":`Sets the hue of the color, from 0 to 239: where it lies in the range from red through yellow, green, cyan, blue and magenta back to red.`,"edit-colors-sat":`Sets the saturation of the color, from 0 to 240: with 0 it is a gray, the higher the number, the purer the color.`,"edit-colors-lum":`Sets the luminosity of the color, from 0 to 240: 0 is black, 240 is white.`,"edit-colors-red":`Sets how much red the color has, from 0 to 255.`,"edit-colors-green":`Sets how much green the color has, from 0 to 255.`,"edit-colors-blue":`Sets how much blue the color has, from 0 to 255.`,"edit-colors-add":`Puts the color into a box of the custom colors, so that it can be chosen again later.`},z=(e,...t)=>({key:e,selectors:t}),B=(e,t)=>z(e,`label:has(> input[value="${t}"])`),Jp=(e,t)=>z(e,`.buttons > paint-button:nth-of-type(${t})`),Yp=(e,t,n)=>[`svg.${n}`,`label.${t}`,`input.${t}`,`span.unit.${t}`].map(t=>z(e,t)),Xp=(e,t)=>[z(e,`input[name="${t}"]`),z(e,`span.field-label[data-field="${t}"]`)],Zp={"paint-dialog-attributes":[z(`attributes-width`,`.dimensions > span:nth-of-type(1)`),z(`attributes-width`,`input[name="width"]`),z(`attributes-height`,`.dimensions > span:nth-of-type(2)`),z(`attributes-height`,`input[name="height"]`),B(`attributes-inches`,`inches`),B(`attributes-cm`,`cm`),B(`attributes-pels`,`pels`),B(`attributes-black-and-white`,`black-and-white`),B(`attributes-colors`,`colors`),z(`common-group`,`form > fieldset:nth-of-type(1)`),z(`common-group`,`form > fieldset:nth-of-type(2)`),Jp(`common-ok`,1),Jp(`common-cancel`,2),Jp(`attributes-default`,3)],"paint-dialog-stretch-skew":[...Yp(`stretch-skew-stretch-horizontal`,`stretchHorizontal`,`stretch-horizontal`),...Yp(`stretch-skew-stretch-vertical`,`stretchVertical`,`stretch-vertical`),...Yp(`stretch-skew-skew-horizontal`,`skewHorizontal`,`skew-horizontal`),...Yp(`stretch-skew-skew-vertical`,`skewVertical`,`skew-vertical`),z(`common-group`,`.group.stretch`,`.caption.stretch`),z(`common-group`,`.group.skew`,`.caption.skew`),z(`common-ok`,`paint-button.ok`),z(`common-cancel`,`paint-button.cancel`)],"paint-dialog-flip-and-rotate":[B(`flip-rotate-flip-horizontal`,`flip-horizontal`),B(`flip-rotate-flip-vertical`,`flip-vertical`),B(`flip-rotate-rotate`,`rotate`),B(`flip-rotate-rotate`,`90`),B(`flip-rotate-rotate`,`180`),B(`flip-rotate-rotate`,`270`),z(`common-group`,`fieldset`),Jp(`common-ok`,1),Jp(`common-cancel`,2)],"paint-dialog-custom-zoom":[z(`custom-zoom-current`,`.current-level > span.label`),z(`custom-zoom-current`,`.current-level > span:not(.label)`),...[`1`,`2`,`4`,`6`,`8`].map(e=>B(`custom-zoom-zoom-to`,e)),z(`custom-zoom-zoom-to`,`fieldset`),Jp(`common-ok`,1),Jp(`common-cancel`,2)],"paint-dialog-edit-colors":[z(`edit-colors-basic`,`.cells.basic`),z(`edit-colors-basic`,`.label.basic`),z(`edit-colors-custom`,`.cells.custom`),z(`edit-colors-custom`,`.label.custom`),z(`edit-colors-define`,`paint-button.define`),z(`common-ok`,`paint-button.ok`),z(`common-cancel`,`paint-button.cancel`),z(`edit-colors-matrix`,`.matrix-frame`),z(`edit-colors-luminosity`,`.bar-frame`),z(`edit-colors-sample`,`.sample`),z(`edit-colors-sample`,`.sample-label > .color`),z(`edit-colors-sample`,`.sample-label > .solid`),...Xp(`edit-colors-hue`,`h`),...Xp(`edit-colors-sat`,`s`),...Xp(`edit-colors-lum`,`l`),...Xp(`edit-colors-red`,`r`),...Xp(`edit-colors-green`,`g`),...Xp(`edit-colors-blue`,`b`),z(`edit-colors-add`,`paint-button.add`)]},Qp,$p=class extends _{static{Qp=this}constructor(...e){super(...e),this.text=``,this.fontsListener=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),document.fonts.addEventListener(`loadingdone`,this.fontsListener)}disconnectedCallback(){super.disconnectedCallback(),document.fonts.removeEventListener(`loadingdone`,this.fontsListener)}static get styles(){return o`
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
        padding: 7px 0 0 ${Dp.textLeft-1}px;
      }

      div.window > div {
        position: static;
      }
    `}render(){let e=this.partBox;if(!e||!this.text)return h``;let{measure:t,lineHeight:n}=this.getMeasure(),r=Np(this.text,t),i=Fp(r.map(t),n),{x:a,y:o}=Ip(e,i,{width:innerWidth,height:innerHeight}),s=(e,t)=>({left:`${e}px`,top:`${t}px`,width:`${i.width}px`,height:`${i.height}px`});return h`<div
        class="shadow"
        style="${T(s(a+6,o+6))}"
      ></div>
      <div
        class="window"
        role="tooltip"
        style="${T({...s(a,o),"line-height":`${n}px`})}"
      >
        ${r.map(e=>h`<div>${e}</div>`)}
      </div>`}getMeasure(){Qp.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=Qp.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this),a=Pp(Number.parseFloat(r));return e?(e.font=`${t} ${n} ${r} ${i}`,{measure:t=>e.measureText(t).width,lineHeight:a}):{measure:e=>e.length*Number.parseFloat(r)*.5,lineHeight:a}}};N([y()],$p.prototype,`text`,void 0),N([y({attribute:!1})],$p.prototype,`partBox`,void 0),$p=Qp=N([v(`paint-help-window`)],$p);var em,tm=({left:e,top:t,width:n,height:r})=>({x:e,y:t,width:n,height:r}),nm=({x:e,y:t},n)=>e>=n.left&&e<n.right&&t>=n.top&&t<n.bottom,rm=em=class extends _{static get styles(){return o`
      /*
       * The layer covers the application on a page that embeds it, and
       * nothing of the page around it; elsewhere, as on the application's
       * own page, the browser's view, see willUpdate().
       */
      :host {
        position: absolute;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
      }

      div.catcher {
        position: absolute;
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
    `}constructor(){super(),this.helpState=`idle`,this.wasInactive=!1,this.focusBeforeMenu=null,this.menuEntries=[{caption:`What's This?`,mnemonic:`W`,helpText:``,instance:{execute:()=>{this.menuPart&&this.show(this.menuPart)}}}],this.addEventListener(`set-help-text`,e=>e.stopPropagation())}connectedCallback(){super.connectedCallback(),this.stopFollowingActivity=Pn(()=>{w(this)||this.helpState!==`question`&&this.helpState!==`shown`||this.handle({type:`key`,key:`Escape`,shiftKey:!1})})}disconnectedCallback(){super.disconnectedCallback(),this.stopFollowingActivity?.()}willUpdate(e){super.willUpdate(e),this.style.position=rr(this)?``:`fixed`}render(){let e=this.helpState===`question`,t=this.menuPosition?void 0:this.pointer;return h`${e?h`<div
              class="${t?`catcher over-window`:`catcher`}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${e=>e.preventDefault()}"
            ></div>`:``}
      ${e&&t?this.renderPointer(t):``}
      <paint-help-window
        .text="${this.shown?qp[this.shown.key]:``}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderPointer({x:e,y:t}){return h`<svg
      class="pointer"
      style="${T({left:`${Math.floor(e)}px`,top:`${Math.floor(t)}px`})}"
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
    </svg>`}getDialogRoot(){let e=this.window?.getRootNode();return e instanceof ShadowRoot?e:void 0}isInFront(){let e=this.getDialogRoot()?.host,t=[...e?.parentNode?.children??[]].filter(e=>!(e instanceof em));return!!e&&t[t.length-1]===e}getHit({x:e,y:t}){let n=this.getDialogRoot(),r=(n?.host.getRootNode())?.elementsFromPoint(e,t).find(e=>!(e instanceof em));if(n&&r===n.host)return Tt([...n.querySelectorAll(`input:disabled`)],{x:e,y:t},e=>tm(e.getBoundingClientRect()))??n.elementsFromPoint(e,t).find(e=>n.contains(e))}getPartOf(e){let t=this.getDialogRoot();if(!t||!e)return;let n=jp(e,(Zp[t.host.localName]??[]).map(({key:e,selectors:n})=>({key:e,elements:n.map(e=>t.querySelector(e)).filter(e=>!!e)})),(e,t)=>e.contains(t)),r=n&&Ap(n.elements.map(e=>tm(e.getBoundingClientRect())));return n&&r?{key:n.key,box:r}:void 0}getTarget(e){let t=this.getHit(e),n=this.window?.shadowRoot;if(!t)return`outside`;if(n?.host===t){let t=n.elementsFromPoint(e.x,e.y).find(e=>n.contains(e));return t?.closest(`paint-window-title-bar-button[help]`)?`help-button`:t?.closest(`paint-window-title-bar-button[close]`)?`close-button`:t?.closest(`div.title-bar`)?`title-bar`:`face`}return this.getPartOf(t)?t instanceof HTMLInputElement&&t.type===`text`&&!t.disabled?`field`:`part`:`face`}handle(e,t){let n=Rp(this.helpState,e),{state:r}=n;if(n.hide&&this.hide(),n.close&&this.window?.onClose(),n.titleMenu&&this.window?.holdTitleMenu(),n.show){let e=this.getPartOf(n.show===`focused`?C():t&&this.getHit(t));e?this.show(e):r=`idle`}return n.menu&&this.openMenu(n.menu,t),this.setHelpState(r,n.menu===`focused`?void 0:t),n}openMenu(e,t){let n=this.getPartOf(e===`focused`?C():t&&this.getHit(t)),r=t??(n&&am(n.box));this.menuPart=r?n:void 0,this.menuPosition=this.menuPart&&r?{...r}:void 0,this.focusBeforeMenu=C(S(this)?.getRootNode()??document)}isDialogWaiting(){return Wn(this.getDialogRoot()?.host)}setHelpState(e,t){this.helpState=e,(this.window?.shadowRoot?.querySelector(`paint-window-title-bar-button[help]`))?.toggleAttribute(`pressed`,e===`question`),this.movePointer(t)}movePointer(e){let t=this.window?.getBoundingClientRect();this.pointer=this.helpState===`question`&&e&&t&&nm(e,t)?e:void 0}show(e){this.window&&!this.shown&&(this.wasInactive=this.window.inactive,this.window.inactive=!0),this.shown=e,this.helpState=`shown`}hide(){this.shown&&this.window&&(this.window.inactive=this.wasInactive),this.shown=void 0}get isMenuOpen(){return!!this.menuPosition}get state(){return this.helpState}hasFocus(){let e=C(),t=this.window?.getRootNode();return!!e&&t instanceof ShadowRoot&&t.contains(e)}onCatcherDown(e){e.preventDefault(),(e.button===0||e.button===2)&&this.handle({type:`press`,button:e.button===0?`left`:`right`,target:this.getTarget(im(e))},im(e))}onCatcherUp(e){(e.button===0||e.button===2)&&this.handle({type:`release`,button:e.button===0?`left`:`right`,target:this.getTarget(im(e))},im(e))}onCatcherMove(e){this.movePointer(im(e))}handleMenuKey(e){let t=this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`),n=Gp(e.key,e.shiftKey,(t?.highlighted??-1)>=0);return n===`waits`?(this.onMenuClosed(),Kn(this.getDialogRoot()?.host)):n===`menu`&&t?.handleKey(e)&&this.onMenuClosed(),{state:this.helpState,swallow:!0}}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.menuPart=void 0,this.setHelpState(this.shown?`shown`:`idle`);let e=this.focusBeforeMenu;this.focusBeforeMenu=null,e instanceof HTMLElement&&e.isConnected&&!Pt(this,C())&&e.focus({preventScroll:!0})}};N([b()],rm.prototype,`helpState`,void 0),N([b()],rm.prototype,`pointer`,void 0),N([b()],rm.prototype,`shown`,void 0),N([b()],rm.prototype,`menuPosition`,void 0),rm=em=N([v(`paint-window-help`)],rm);var im=({clientX:e,clientY:t})=>({x:e,y:t}),am=({x:e,y:t,width:n,height:r})=>({x:e+n/2,y:t+r/2}),om,sm=e=>!e.hasFocus()||e.isDialogWaiting(),cm=()=>{let e=C();return e instanceof HTMLInputElement&&e.type===`text`&&!e.disabled},lm=({button:e})=>({0:`left`,2:`right`})[e],um=[],dm=(e=Mn())=>{let t=[...um].reverse().find(t=>!!e&&S(t)===e);return t?.isInFront()?t:void 0},fm=e=>dm(e.composedPath().find(e=>e.localName===`paint-app`)??Mn()),pm=e=>[...new Set([fm(e),dm()])].filter(e=>!!e);function mm(e){let t=S(e)?.shadowRoot;if(!t)return;let n=document.createElement(`paint-window-help`);n.window=e,t.appendChild(n),um.push(n)}function hm(e){let t=um.find(t=>t.window===e);return!!t&&(t.state!==`idle`||t.isMenuOpen)}Cu(hm);function gm(e){let t=um.findIndex(t=>t.window===e);t>=0&&(um[t].remove(),um.splice(t,1))}addEventListener(`keydown`,e=>{let t=dm();!t||t.state===`idle`&&!t.isMenuOpen&&sm(t)||(t.isMenuOpen?t.handleMenuKey(e):t.handle({type:`key`,key:e.key,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,inField:cm()},om)).swallow&&(e.preventDefault(),e.stopImmediatePropagation())},!0);var _m=(e,t)=>{om=im(e);for(let n of pm(e))vm(n,e,t)},vm=(e,t,n)=>{let r=lm(t);if(!r||e.state===`question`||e.isDialogWaiting()&&Jn(t))return;let i=im(t);if(e.isMenuOpen){let a={type:n,button:r,target:e.getTarget(i)};!t.composedPath().includes(e)&&zp(a)&&t.preventDefault();return}let a=e.handle({type:n,button:r,target:e.getTarget(i)},i);(a.keepFocus||a.state===`held`)&&t.preventDefault()};addEventListener(`pointerdown`,e=>_m(e,`press`),!0),addEventListener(`pointerup`,e=>_m(e,`release`),!0),addEventListener(`pointermove`,e=>{om=im(e)},{capture:!0,passive:!0}),addEventListener(`contextmenu`,e=>{let t=fm(e);(t?.isMenuOpen||t?.state!==`question`&&t?.getTarget(im(e))===`part`)&&e.preventDefault()},!0);var ym=class extends _{static get styles(){return o`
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
        /*
         * The position moves the window from the cover's left edge, also on
         * a page written from right to left, where it would lie at the right
         * edge and move with its width.
         */
        left: 0;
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
        /*
         * A finger on the title moves the window in every direction: the
         * browser does not take its moves to scroll or zoom the page.
         */
        touch-action: none;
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

      /*
       * A window of its own that can be resized, not a tool window.
       * Measured in Windows 95, on the topic window of Paint's help: its
       * frame is 4 pixels wide, one more silver row and column inside than
       * that of a dialog.
       */
      :host([sizable]:not([tool])) .wrapper {
        padding: 2px;
      }

      /* The window's small icon, before its title. */
      ::slotted([slot='icon']) {
        margin-right: 2px;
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
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.closeDisabled=!1,this.inactive=!1,this.minimize=!1,this.maximize=!1,this.maximized=!1,this.position={x:100,y:50},this.mousePosition=null,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),document.addEventListener(`pointercancel`,this.pointerUpListener),this.addEventListener(`pointerdown`,e=>this.onTitlePress(e),{capture:!0}),this.addEventListener(`pointerup`,e=>this.onTitleRelease(e),{capture:!0}),this.addEventListener(`contextmenu`,e=>{Kp(e.composedPath()[0])||e.preventDefault()}),this.moveWindow()}render(){return h`
      <div class="wrapper">
        <div
          class="title-bar"
          @pointerdown="${this.onPointerDown}"
          @contextmenu="${e=>e.preventDefault()}"
        >
          <slot name="icon"></slot>
          <span class="title">${this.caption}</span>
          ${this.minimize?h`<paint-window-title-bar-button
                minimize
                @click="${()=>this.dispatchEvent(new CustomEvent(`minimize`))}"
              ></paint-window-title-bar-button>`:``}
          ${this.maximize?h`<paint-window-title-bar-button
                ?maximize="${!this.maximized}"
                ?restore="${this.maximized}"
                @click="${()=>this.dispatchEvent(new CustomEvent(`maximize`))}"
              ></paint-window-title-bar-button>`:``}
          ${this.help?h`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?h`<paint-window-title-bar-button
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
    `}connectedCallback(){super.connectedCallback();let e=this.hasAttribute(`modeless`);this.hasAttribute(`help`)&&!e&&mm(this),this.hasAttribute(`tool`)||(e||gu(this,!0),this.hasAttribute(`role`)||this.setAttribute(`role`,`dialog`),this.setAttribute(`aria-modal`,String(!e)))}updated(e){super.updated(e),e.has(`caption`)&&this.hasAttribute(`role`)&&this.setAttribute(`aria-label`,this.caption)}disconnectedCallback(){super.disconnectedCallback(),gm(this),gu(this,!1),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener),document.removeEventListener(`pointercancel`,this.pointerUpListener)}onPointerDown(e){e.button===0&&(this.mousePosition={clientX:e.clientX,clientY:e.clientY},this.dragPointerId=e.pointerId)}isOnTitle(e){let t=e.composedPath(),n=this.shadowRoot?.querySelector(`div.title-bar`);return!!n&&t.includes(n)&&!t.some(e=>e instanceof Element&&e.localName===`paint-window-title-bar-button`)}onTitlePress(e){e.button===2&&this.isOnTitle(e)&&yu(this)?.pressTitle(this)}onTitleRelease(e){e.button===2&&this.isOnTitle(e)&&yu(this)?.releaseTitle(this,{x:e.clientX,y:e.clientY})}holdTitleMenu(){yu(this)?.pressTitle(this)}getPlace(){return this.mover?.getPlace()??{...this.position}}setPlace(e,t){this.mover?this.mover.setPlace(e,t):(this.position={...e},this.moveWindow())}onPointerMove({clientX:e,clientY:t,pointerId:n}){if(this.mousePosition&&n===this.dragPointerId){({x:e,y:t}=Cr({x:e,y:t},ir(this)));let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}onPointerUp({pointerId:e}){e===this.dragPointerId&&(this.mousePosition=null,this.dragPointerId=void 0)}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.closeDisabled||this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};N([y({type:String})],ym.prototype,`caption`,void 0),N([y({type:Boolean})],ym.prototype,`help`,void 0),N([y({type:Boolean})],ym.prototype,`close`,void 0),N([y({type:Boolean})],ym.prototype,`closeDisabled`,void 0),N([y({type:Boolean,reflect:!0})],ym.prototype,`inactive`,void 0),N([y({type:Boolean})],ym.prototype,`minimize`,void 0),N([y({type:Boolean})],ym.prototype,`maximize`,void 0),N([y({type:Boolean})],ym.prototype,`maximized`,void 0),ym=N([v(`paint-window`)],ym);var bm=`M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z`,xm=class extends _{static get styles(){return o`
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
    `}constructor(){super(),this.help=!1,this.close=!1,this.minimize=!1,this.maximize=!1,this.restore=!1,this.small=!1,this.disabled=!1,this.pressed=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation(),this.disabled&&e.preventDefault()})}render(){return h` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.minimize)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M2,7h6v2H2V7z" />
        </svg>
      `;if(this.maximize)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M1,0h9v9H1V0zM2,2v6h7V2H2z" />
        </svg>
      `;if(this.restore)return h`
        <svg viewBox="0 0 12 10" width="12" height="10">
          <path d="M3,0h6v6H7V5h1V2H4v1H3V0zM1,3h6v6H1V3zM2,5v3h4V5H2z" />
        </svg>
      `;if(this.help)return h`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close&&this.small)return h`
        <svg viewBox="0 0 6 5" width="6" height="5">
          <path
            d="M0,0h2v1h2V0h2v1H5v1H4v1h1v1h1v1H4V4H2v1H0V4h1V3h1V2H1V1H0V0z"
          />
        </svg>
      `;if(this.close&&this.disabled)return h`
        <svg viewBox="0 0 9 10" width="9" height="10">
          <path class="shadow" transform="translate(1 1)" d="${bm}" />
          <path d="${bm}" />
        </svg>
      `;if(this.close)return h`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path d="${bm}" />
        </svg>
      `}};N([y({type:Boolean})],xm.prototype,`help`,void 0),N([y({type:Boolean})],xm.prototype,`close`,void 0),N([y({type:Boolean})],xm.prototype,`minimize`,void 0),N([y({type:Boolean})],xm.prototype,`maximize`,void 0),N([y({type:Boolean})],xm.prototype,`restore`,void 0),N([y({type:Boolean,reflect:!0})],xm.prototype,`small`,void 0),N([y({type:Boolean,reflect:!0})],xm.prototype,`disabled`,void 0),N([y({type:Boolean,reflect:!0})],xm.prototype,`pressed`,void 0),xm=N([v(`paint-window-title-bar-button`)],xm);var Sm=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function Cm(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function wm(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function Tm(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function Em(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}function Dm(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}function Om(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let r=e.key.toLowerCase();if(r in t)return t[r];if(r in n)return n[r];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}var km={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":Sm?173:189,"=":Sm?61:187,";":Sm?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},V={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},Am={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},H={16:!1,18:!1,17:!1,91:!1},U={};for(let e=1;e<20;e++)km[`f${e}`]=111+e;var W=[],jm=new Map,Mm=new WeakMap,Nm=null,Pm=null,Fm=null,Im=`all`,Lm=new Map,Rm=e=>km[e.toLowerCase()]||V[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),zm=e=>Object.keys(km).find(t=>km[t]===e),Bm=e=>Object.keys(V).find(t=>V[t]===e),Vm=e=>{Im=e||`all`},Hm=()=>Im||`all`,Um=()=>W.slice(0),Wm=()=>W.map(e=>zm(e)||Bm(e)||String.fromCharCode(e)),Gm=()=>{let e=[];return Object.keys(U).forEach(t=>{U[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>Rm(e))})})}),e},Km=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},qm=e=>(typeof e==`string`&&(e=Rm(e)),W.indexOf(e)!==-1),Jm=(e,t)=>{let n,r;e||=Hm();for(let t in U)if(Object.prototype.hasOwnProperty.call(U,t))for(n=U[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>rh(e)):r++;Hm()===e&&Vm(t||`all`)};function Ym(){jm.clear()}function Xm(e){let t=Mm.get(e);if(t!==void 0)return t;let n=e.code,r=n?jm.get(n):void 0,i=r===void 0?Om(e,km,V):r;return Mm.set(e,i),i}function Zm(e){let t=Xm(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=Rm(e.key));let n=W.indexOf(t);if(n>=0&&W.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(W.splice(0,W.length),Ym()):e.code&&jm.delete(e.code),(t===93||t===224)&&(t=91),t in H){H[t]=!1;for(let e in V)V[e]===t&&(G[e]=!1)}}var Qm=(e,...t)=>{if(e===void 0)Object.keys(U).forEach(e=>{Array.isArray(U[e])&&U[e].forEach(e=>$m(e)),delete U[e]}),rh(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&$m(e)});else if(typeof e==`object`)e.key&&$m(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),$m({key:e,scope:n,method:r,splitKey:`+`})}},$m=({key:e,scope:t,method:n,splitKey:r=`+`})=>{Em(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:Rm(a);if(!U[o])return;t||=Hm();let s=i.map(Rm),c=[];U[o]=U[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&Dm(e.key.split(e.splitKey).map(Rm),s);return r&&c.push(e.element),!r}),c.forEach(e=>rh(e))})};function eh(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&Rm(t.key)in H;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function th(e,t){let n=U[`*`],r=Xm(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(G.filter||Km).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!jm.has(e.code)&&jm.set(e.code,r),W.indexOf(r)===-1&&r!==229&&W.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=Am[t];e[t]&&W.indexOf(n)===-1?W.push(n):!e[t]&&W.indexOf(n)>-1?W.splice(W.indexOf(n),1):t===`metaKey`&&e[t]&&(W=W.filter(e=>e in Am||e===r))}),r in H){H[r]=!0;for(let t in V)Object.prototype.hasOwnProperty.call(V,t)&&(G[t]=e[Am[V[t]]]);if(!n&&!(r in U))return}for(let t in H)Object.prototype.hasOwnProperty.call(H,t)&&(H[t]=e[Am[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(W.indexOf(17)===-1&&W.push(17),W.indexOf(18)===-1&&W.push(18),H[17]=!0,H[18]=!0);let i=e.type===`keyup`?W.slice():W,a=H;if(e.type===`keyup`){a={};for(let e in H)Object.prototype.hasOwnProperty.call(H,e)&&(a[e]=H[e])}e.type===`keyup`&&r in H&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&Zm(e);let o=Hm();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&eh(e,n[r],o,t,i,a);if(!(r in U))return;let s=U[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(Rm(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&eh(e,r,o,t,i,a)}}var G=function e(t,n,r){W=[],Ym();let i=Em(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;if(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`){let e=n;e.scope&&(o=e.scope),e.element&&(s=e.element),e.keyup&&(l=e.keyup),e.keydown!==void 0&&(u=e.keydown),e.capture!==void 0&&(f=e.capture),typeof e.splitKey==`string`&&(d=e.splitKey),e.single===!0&&(p=!0)}for(typeof n==`string`&&(o=n),p&&Qm({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=Tm(V,e));let t=e[e.length-1];t=t===`*`?`*`:Rm(t),t in U||(U[t]=[]),U[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!Lm.has(s)){let e=(e=window.event)=>th(e,s),t=(e=window.event)=>{th(e,s),Zm(e)};Lm.set(s,{keydownListener:e,keyupListenr:t,capture:f}),Cm(s,`keydown`,e,f),Cm(s,`keyup`,t,f)}if(!Nm){let t=t=>{if(t.target===window){W=[],Ym();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1}};Nm={listener:t,capture:f},Cm(window,`focus`,t,f),Cm(window,`blur`,t,f)}if(!Pm&&typeof document<`u`){let t=()=>{W=[],Ym();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1},n=t,r=t;document.addEventListener(`fullscreenchange`,n),document.addEventListener(`webkitfullscreenchange`,r),Pm={fullscreen:n,webkit:r}}Fm||(Fm=()=>{W=[],Ym();for(let e in H)H[e]=!1;for(let t in V)e[t]=!1},Cm(window,`afterprint`,Fm))}};function nh(e,t=`all`){let n=W,r={};for(let e in H)r[e]=H[e];let i={};for(let e in V)i[e]=G[e];let a=Object.values(U).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=Rm(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{W=s.map(Rm);for(let e in H)H[e]=W.indexOf(Number(e))!==-1;for(let e in V)G[e]=H[V[e]];Object.keys(U).forEach(n=>{U[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,H[17],H[18],H[16],H[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:H[17]},altKey:{value:H[18]},shiftKey:{value:H[16]},metaKey:{value:H[91]}}),e.keys=W.slice(0),e.method(t,e)}})})}finally{W=n;for(let e in H)H[e]=r[e];for(let e in V)G[e]=i[e]}}function rh(e){let t=Object.values(U).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||Lm.size<=0){if(Array.from(Lm.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=Lm.get(e)||{};t&&n&&(wm(e,`keyup`,n,r),wm(e,`keydown`,t,r),Lm.delete(e))}),Lm.clear(),Object.keys(U).forEach(e=>delete U[e]),Nm){let{listener:e,capture:t}=Nm;wm(window,`focus`,e,t),wm(window,`blur`,e,t),Nm=null}Pm&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,Pm.fullscreen),document.removeEventListener(`webkitfullscreenchange`,Pm.webkit),Pm=null),Fm&&=(wm(window,`afterprint`,Fm),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=Lm.get(e)||{};t&&n&&(wm(e,`keyup`,n,r),wm(e,`keydown`,t,r),Lm.delete(e))}}var ih={getPressedKeyString:Wm,setScope:Vm,getScope:Hm,deleteScope:Jm,getPressedKeyCodes:Um,getAllKeyCodes:Gm,isPressed:qm,filter:Km,trigger:nh,unbind:Qm,keyMap:km,modifier:V,modifierMap:Am};for(let e in ih){let t=e;Object.prototype.hasOwnProperty.call(ih,t)&&(G[t]=ih[t])}if(typeof window<`u`){let e=window.hotkeys;G.noConflict=t=>(t&&window.hotkeys===G&&(window.hotkeys=e),G),window.hotkeys=G}var ah=2,oh={NumpadAdd:1,NumpadSubtract:-1},sh={"+":1,"-":-1};function ch(e){return e.ctrlKey||e.altKey||e.metaKey||dh(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:oh[e.code]??0:sh[e.key]??0}function lh(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,ah),!0;default:return!1}}function uh(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}function dh(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}function fh(e){e.magnifierSize!==1&&e.tool.instance instanceof Al&&(e.tool=ql,e.text.active=!1,qc(e))}function ph(e){let{canvas:t,context:n,history:r,colors:i,palette:a}=e;if(!t||!n)return;let o=n.getImageData(0,0,t.width,t.height);Ia(o.data),n.putImageData(o,0,0),e.blackAndWhite=!0,e.palette=Va(a),e.colors={primary:Ba(i.primary),secondary:Ba(i.secondary)},e.document.dirty=!0,r?.clear(),r?.commit()}function mh(e){e.blackAndWhite=!1,e.palette=[...Sa]}function hh(e){mh(e),e.colors={...xa}}function gh(e){e.blackAndWhite=!0,e.palette=[...Oa],e.colors={...xa}}function K(e){let t=O(e);t.tool.instance?.onFinish?.(t)&&t.history?.commit()}function _h(e){let t=O(e);t.tool.instance?.onCancel?.(t)}var vh=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),yh=vh?Promise.resolve().then(function(){return wh}):Promise.resolve().then(function(){return kh});async function bh(...e){return(await yh).default(...e)}vh?Promise.resolve().then(function(){return Dh}):Promise.resolve().then(function(){return Ah});var xh=vh?Promise.resolve().then(function(){return Oh}):Promise.resolve().then(function(){return jh});async function Sh(...e){return(await xh).default(...e)}var Ch=async e=>{let t=await e.getFile();return t.handle=e,t},wh={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map(Ch));return e[0].multiple?r:r[0]}};function Th(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return Th=function(e){this.s=e,this.n=e.next},Th.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new Th(e)}var Eh=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new Th(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(Eh(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},Dh={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:Eh(t,e.recursive,void 0,e.skipDirectory)}},Oh={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?(await e.stream().pipeTo(c),s):`body`in e?(await e.body.pipeTo(c),s):(await c.write(await e),await c.close(),s)}},kh={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},Ah={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},jh={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}};function Mh(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}async function Nh(e,t,n){let{document:r}=O(e),{changes:i,generation:a}=r;r.saves??=ou();let{saves:o}=r;o.started++;let s=o.started,c=o.inFlight>0;o.inFlight++;let l=Mh(t),u;try{u=await n(await l)}finally{o.inFlight--}return r.generation===a?s<o.finished?r.dirty=!0:(o.finished=s,!c&&s===o.started&&r.changes===i&&(r.dirty=!1)):await Ph(r,u),u}async function Ph(e,t){let{generation:n,handle:r}=e;if(!t?.isSameEntry||!r)return;let i;try{i=await t.isSameEntry(r)}catch{return}i&&e.generation===n&&(e.dirty=!0)}var Fh=/\.png$/i,Ih=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;function Lh(e){return Fh.test(e)}function Rh(e){return Lh(e)?e:`${e.replace(Ih,``)}.png`}function zh(e,t,{document:n,element:r}){n.handle=e,n.title=t,k(r)}function Bh(e,t,n){let{document:r}=n;r.generation=(r.generation??0)+1,r.saves=ou(),r.dirty=!1,zh(e,t,n)}var Vh=class{async execute(e){if(!e.canvas)return;K(e);let{document:t}=e,n=t.generation,r=await Nh(e,e.canvas,t=>Sh(t,{fileName:Rh(e.document.title),extensions:[`.png`],description:`PNG files`}));r&&t.generation===n&&zh(r,r.name,e)}},Hh=class{async execute(e){K(e);let{canvas:t,document:n}=e,{handle:r}=n;t&&r?await Nh(e,t,e=>Sh(e,void 0,r)):await new Vh().execute(e)}};function Uh(e){let{document:t,element:n,selection:r}=e;return!t.closing&&(t.dirty||!!r?.pixels||!!n?.holdsTypedText)}async function Wh(e){if(!Uh(e))return;let t=await Ki(e.element,`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)throw Error(`User cancelled operation.`);t===`yes`&&await new Hh().execute(e)}function Gh(e){if(e.length<30||e[0]!==66||e[1]!==77)return!1;let t=new DataView(e.buffer,e.byteOffset,e.length);return(t.getUint32(14,!0)===12?t.getUint16(24,!0):t.getUint16(28,!0))===1}var Kh=[137,80,78,71,13,10,26,10],qh=[73,72,68,82];function Jh(e){if(e.length<24||!Yh(e,0,Kh)||!Yh(e,12,qh))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}function Yh(e,t,n){return n.every((n,r)=>e[t+r]===n)}function Xh(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise((t,n)=>{let r=new Image;r.onload=()=>{URL.revokeObjectURL(r.src),t(r)},r.onerror=()=>{URL.revokeObjectURL(r.src),n(Error(`The image cannot be decoded.`))},r.src=URL.createObjectURL(e)})}var Zh=class extends Error{constructor(e){super(`The file ${e} is not an image.`),this.name=`UnreadableFileError`}};function Qh(e){return`${e}\nPaint cannot read this file.\nThis is not a valid bitmap file.`}async function $h(e,t,n){try{return await Xh(e)}catch{throw n?.(),await Gi(t,`paint-dialog-message-box`,{prompt:Qh(e.name),icon:`warning`,title:`Paint`,layout:`ok`,closeDisabled:!0}),new Zh(e.name)}}async function eg(e,{canvas:t,previewCanvas:n,context:r,element:i},a,o){if(e.size===0){let{width:e,height:i}=ea();return tg({canvas:t,previewCanvas:n,context:r},e,i,a),!1}let s=new Uint8Array(await e.slice(0,30).arrayBuffer()),c=Jh(s.subarray(0,24));c&&!Xi(c.width,c.height)&&await ng(i);let l=await $h(e,i,o);Xi(l.width,l.height)||(`close`in l&&l.close(),await ng(i));let{width:u,height:d}=l;return tg({canvas:t,previewCanvas:n,context:r},u,d,a)&&r?.drawImage(l,0,0),Gh(s)}function tg({canvas:e,previewCanvas:t,context:n},r,i,a){return!e||!t||!n?!1:(a?.(),e.width=t.width=r,e.height=t.height=i,n.fillStyle=`white`,n.fillRect(0,0,r,i),!0)}async function ng(e){throw await Zi(e),Error(`The image exceeds the supported bitmap size.`)}async function rg(e,t,n){K(n);try{await Wh(n)}catch{return}let r=t?await t.getFile():e,i;try{i=await eg(r,n,()=>_h(n),()=>ig(n))}catch(e){if(e instanceof Zh)return;throw e}n.history?.clear(),n.history?.commit();let a=O(n);Rl(a),i?gh(a):a.blackAndWhite&&hh(a),Bh(Lh(r.name)?t:void 0,r.name,n)}function ig(e){let t=O(e);t.history?.clear(),t.history?.commit(),Bh(void 0,au,t)}function ag(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await rg(await n.getFile(),n,e)})}function og(e,t){return e.flatMap(e=>{let n=Math.max(e.x,t.x),r=Math.max(e.y,t.y),i=Math.min(e.x+e.width,t.x+t.width),a=Math.min(e.y+e.height,t.y+t.height);if(n>=i||r>=a)return[e];let o=e.x+e.width,s=e.y+e.height;return[{x:e.x,y:e.y,width:e.width,height:r-e.y},{x:e.x,y:a,width:e.width,height:s-a},{x:e.x,y:r,width:n-e.x,height:a-r},{x:i,y:r,width:o-i,height:a-r}].filter(({width:e,height:t})=>e>0&&t>0)})}function sg({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var cg=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1}clear(){this.stack.length=0,this.stackPointer=-1,this.leftPixels=void 0}leavePixels(e,t){this.leftPixels={blocks:e,fillStyle:t,steps:new WeakSet(this.stack.map(({imageData:e})=>e)),isShown:!1},this.drawLeftPixels(this.leftPixels),this.updateElement()}wipeLeftPixels(){let{leftPixels:e}=this;return e?(this.leftPixels=void 0,this.showCurrentEntry(e,!1)):!1}hideLeftPixels(){let{leftPixels:e}=this;e?.isShown&&this.showCurrentEntry(e,!1)}showLeftPixels(){let{leftPixels:e}=this,t=this.stack[this.stackPointer];e&&!e.isShown&&t&&e.steps.has(t.imageData)&&(this.drawLeftPixels(e),this.updateElement())}leaveOutPixels(e){let{leftPixels:t}=this;t&&(t.blocks=og(t.blocks,e),t.blocks.length===0&&(this.leftPixels=void 0),this.showCurrentEntry(t,t.blocks.length>0))}commit(){this.push(this.readEntry()),this.updateElement()}commitIfChanged(){let e=this.readEntry(),t=!e||!this.isCurrentEntry(e);return t&&this.push(e),this.updateElement(),t}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry()}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry()}revert(){this.stackPointer>=0&&this.restoreEntry()}repeatLast(){let e=this.stack[this.stackPointer];e&&this.push({...e}),this.updateElement()}replaceLast(){this.canUndo()?this.stackPointer--:this.clear(),this.commit()}dropLast(){this.canUndo()?(this.stackPointer--,this.restoreEntry(),this.push({...this.stack[this.stackPointer]}),this.updateElement()):this.revert()}readEntry(){let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);return r&&n&&i?{height:r,width:n,imageData:i}:void 0}push(e){if(this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift(),e){let t=this.stack.push(e);this.stackPointer=t-1}}isCurrentEntry({height:e,width:t,imageData:n}){if(this.stackPointer<0)return!1;let r=this.stack[this.stackPointer];if(r.height!==e||r.width!==t)return!1;let{leftPixels:i}=this,a=i?.steps.has(r.imageData)?i.shown:void 0,o=sg(n),s=sg(a??r.imageData);for(let e=0;e<o.length;e++)if(o[e]!==s[e])return!1;return!0}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&(r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0),this.leftPixels&&(this.leftPixels.isShown=!1,this.leftPixels.steps.has(n)&&this.drawLeftPixels(this.leftPixels))),this.updateElement()}showCurrentEntry(e,t){let n=this.stack[this.stackPointer],{context:r}=this.drawingContext;return!e.isShown||!n||!r||!e.steps.has(n.imageData)?!1:(r.putImageData(n.imageData,0,0),e.isShown=!1,e.shown=n.imageData,t&&this.drawLeftPixels(e),this.updateElement(),!0)}drawLeftPixels(e){let{context:t}=this.drawingContext;if(t){let{fillStyle:n}=t;t.fillStyle=e.fillStyle;for(let{x:n,y:r,width:i,height:a}of e.blocks)t.fillRect(n,r,i,a);t.fillStyle=n,e.isShown=!0,e.shown=this.readEntry()?.imageData}}updateElement(){k(this.drawingContext.element)}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}};function lg(e){return e.composedPath().some(e=>e.localName===`paint-help`)}function ug(e){return e.key===`F1`&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey}function dg(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`)}function fg(e){e.addEventListener(`dragover`,e=>{e.preventDefault()}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{drawingContext:n}=e,r=[...t.dataTransfer?.items??[]].filter(({kind:e})=>e===`file`);for(let e of r){let t=await e.getAsFileSystemHandle();if(t&&pg(t)){await rg(await t.getFile(),t,n);return}}})}function pg(e){return e.kind===`file`}var mg=8192;function hg(e){return ch(e)}function gg(e,t){let n=e=>t>0?e*2:Math.ceil(e/2),r=n(e.width),i=n(e.height);return{x:e.x+Math.trunc((e.width-r)/2),y:e.y+Math.trunc((e.height-i)/2),width:r,height:i}}function _g(e,t){let{selection:n,tool:r}=e;if(!n)return!1;let i=gg(n,t);return Math.max(i.width,i.height)>mg?!0:jl(e)&&!r.instance?.onScaleWhileHeld?.(e)?!1:(oc(e,!0),(i.width!==n.width||i.height!==n.height)&&sc(e,i),!0)}var vg=class{canExecute(e){let t=R(e);return t?t.hasSelection():!!e.selection}execute(e){let t=R(e);if(t){t.clearSelection();return}let{history:n,selection:r}=e;if(r&&e.context){let t=!!r.pasted;pc(e),t?n?.commitIfChanged()&&n.commit():n?.commit()}}};async function yg(e,{x:t,y:n,width:r,height:i,pixels:a,mask:o},s){let c=a??e.getImageData(t,n,r,i),l=document.createElement(`canvas`);l.width=r,l.height=i;let u=l.getContext(`2d`),d=u?.createImageData(r,i);if(u&&d){if(d.data.set(c.data),o&&!a){let{r:e,g:t,b:n}=Da(s);o.forEach((r,i)=>{r||d.data.set([e,t,n,255],4*i)})}u.putImageData(d,0,0)}return Mh(l)}var bg=class{canExecute(e){let t=R(e);return t?t.hasSelection():`write`in navigator.clipboard&&!!e.selection}async execute(e){let t=R(e);if(t){await t.copy();return}let{colors:n,context:r,selection:i}=e;r&&i&&await navigator.clipboard.write([new ClipboardItem({"image/png":yg(r,i,n.secondary)})])}},xg=class{canExecute({selection:e}){return!!e}async execute({colors:e,context:t,selection:n}){t&&n&&await Sh(await yg(t,n,e.secondary))}},Sg=class{constructor(){this.copy=new bg,this.clearSelection=new vg}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){let t=R(e);t?await t.cut():(await this.copy.execute(e),this.clearSelection.execute(e))}};function Cg(e){iu(e.tool)&&(e.previousEditingTool=e.tool),e.text.active=!1,qc(e),e.tool!==Hl&&e.element?.forgetTool?.(),e.tool=Hl}function wg(e,{canvas:t}){let n=t?.ownerDocument.createElement(`canvas`);if(!n)return;let{width:r,height:i}=e;n.width=r,n.height=i;let a=n.getContext(`2d`);if(a)return a.fillStyle=`white`,a.fillRect(0,0,r,i),a.drawImage(e,0,0),a.getImageData(0,0,r,i)}function Tg({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit())}function Eg(e,t,n){let{canvas:r,previewCanvas:i,context:a}=e;if(!r||!i||!a)return;let o=a.getImageData(0,0,r.width,r.height);r.width=i.width=t,r.height=i.height=n,Tg(e,!1),a.putImageData(o,0,0)}async function Dg(e,t){let{canvas:n,context:r,previewCanvas:i}=t;if(!n||!r||!i)return;if(K(t),!Xi(e.width,e.height)){await Zi(t.element);return}let a=wg(e,t);if(!a)return;let o;if(e.width>n.width||e.height>n.height){let r=await Ki(t.element,`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(r!==`yes`&&r!==`no`)return;if(r===`yes`&&(o={width:Math.max(e.width,n.width),height:Math.max(e.height,n.height)},!Xi(o.width,o.height))){await Zi(t.element);return}}let s=O(t);s.element?.endText?.(),o&&(Eg(s,o.width,o.height),s.history?.commit()),s.blackAndWhite&&Ia(a.data),Cg(s),s.selection={...ui(s),width:e.width,height:e.height,pixels:a,pasted:!0},k(s.element)}var Og=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=R(e);if(t){await t.paste();return}let n=await navigator.clipboard.read();for(let t of n)for(let n of t.types.filter(e=>/^image\//.test(e)))try{await Dg(await Xh(await t.getType(n)),e);return}catch(e){console.error(`Clipboard API paste error`,e)}}},kg=class{async execute(e){let t;try{t=await bh()}catch(t){throw R(e)?.blockKeys(),t}if(t.size===0)return;let n=await $h(t,e.element).catch(()=>void 0);n&&await Dg(n,e)}},Ag=class{canExecute(e){return e&&R(e)?!1:e?.history?.canRedo()??!1}execute(e){if(!e?.history?.canRedo())return;let t=O(e);t.tool.instance?.onRepeat?.(t)||K(e),e.history.canRedo()&&e.history.redo()}},jg=class{execute(e){let t=R(e);if(t){t.selectAll();return}if(!e.canvas)return;K(e),Cg(e);let{width:n,height:r}=e.canvas;e.selection={x:0,y:0,width:n,height:r},k(e.element)}},Mg={caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new class{canExecute(e){return e&&R(e)?!0:(e?.tool.instance?.isDrawing?.(e)??!1)||(e?.history?.canUndo()??!1)}execute(e){let t=e&&R(e);if(t){t.undo();return}let n=e?.tool.instance;e&&(n?.onUndo?n.onUndo(e):n?.onCancel?.(e))||e?.history?.undo()}}},Ng={caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new Sg},Pg={caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new bg},Fg={caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new Og},Ig={caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new vg},Lg={caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new jg},Rg={caption:`Copy To...`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new xg},zg={caption:`Paste From...`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new kg},Bg={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[Mg,{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new Ag},{separator:!0},Ng,Pg,Fg,Ig,Lg,{separator:!0},Rg,zg]},Vg=class{async execute(e){try{e.selection?.pixels&&K(e),e.element?.endText?.(),await Wh(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},Hg=class{canExecute({selection:e,text:t}){return!e&&!t?.active}execute(e){K(e),Tg(e)}},Ug=class{async execute(e){try{K(e),await Wh(e),_h(e);let t=O(e),n=t.colors.secondary;t.blackAndWhite=!1,t.palette=[...Sa],t.selectedPaletteIndex=0,t.colors={...xa,secondary:n},Rl(t);let{width:r,height:i}=ea();Eg(t,r,i),t.history?.clear(),new Hg().execute(t),t.colors={...xa},Bh(void 0,au,t)}catch{}}},Wg=class{async execute(e){K(e);let t=await bh({extensions:[`.png`],description:`PNG Files`});await rg(t,t.handle,e)}},Gg=class{execute(e){K(e),window.print()}},Kg=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await Mh(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},qg={caption:`File`,mnemonic:`F`,helpText:``,entries:[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new Ug},{caption:`Open...`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new Wg},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new Hh},{caption:`Save As...`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new Vh},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new Gg},{caption:`Page Setup...`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new Gg},{caption:`Print...`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new Gg},{separator:!0},{caption:`Send...`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new Kg},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0},{caption:`Recent File`,instance:null,helpText:`Opens this document.`},{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new Vg}]},Jg=class{execute(e){Gi(e.element,`paint-dialog-about`)}},Yg={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`,instance:new class{execute(e){S(e.element)?.shadowRoot?.querySelector(`paint-help`)?.showTopics()}}},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new Jg}]},Xg=class{async execute(e){K(e);let{previewCanvas:t,context:n,element:r}=e;if(!t||!n)return;let{canvas:i}=n;this.unit??=Hu();let a=await Gi(r,`paint-dialog-attributes`,{fields:ju({width:i.width,height:i.height},this.unit),color:e.blackAndWhite?`black-and-white`:`colors`,keepUnit:e=>this.keepUnit(e)});if(!a)return;this.keepUnit(a.unit);let{width:o,height:s}=a,c=await Zg(r,o,s);if(c===`stop`)return;let l=a.color===`black-and-white`&&!e.blackAndWhite?await $g(r):void 0,u=o!==i.width||s!==i.height;c===`apply`&&u&&(Eg(e,o,s),e.history?.commit(),ta({width:o,height:s}));let d=O(e);l===`yes`?ph(d):a.color===`colors`&&d.blackAndWhite&&mh(d),k(d.element)}keepUnit(e){this.unit=e,Uu(e)}};async function Zg(e,t,n){return t>0&&n>0?Xi(t,n)?`apply`:(await Zi(e),`stop`):(await Ki(e,`Bitmaps must be greater than one pixel on a side.`,`warning`,`Paint`),t<0||n<0?`stop`:(ta({width:t,height:n}),`refused`))}var Qg=497;function $g(e){return Gi(e,`paint-dialog-message-box`,{prompt:`Converting to black and white cannot be undone.  This action affects the current file and may cause some loss of color information.
Do you want to continue?`,icon:`warning`,title:`Paint`,layout:`yes-no`,closeDisabled:!0,width:Qg})}var e_=class{execute(e){let{selection:t}=e;if(t||K(e),t?.pixels){t.hidden=void 0;let{data:n}=t.pixels;for(let e=0;e<n.length;e++)e%4!=3&&(n[e]=255-n[e]);k(e.element);return}let{canvas:n,context:r,history:i}=e;if(r&&n){let e=r.globalCompositeOperation;r.globalCompositeOperation=`difference`,r.fillStyle=`white`,t?r.fillRect(t.x,t.y,t.width,t.height):r.fillRect(0,0,n.width,n.height),r.globalCompositeOperation=e,i?.commit()}}};function t_(e){return e.action===`rotate`&&e.param!==180}function n_(e,t,n){let r=u_(t,n),i=e.createImageData(r.width,r.height);return c_(f_(t.data),t,n,f_(i.data)),i}function r_(e,t,n){let r=new Uint8Array(e.length);return c_(e,t,n,r),r}function i_(e,{width:t,height:n}){let r=Math.max(0,e.x),i=Math.max(0,e.y),a={x:r,y:i,width:Math.min(t,e.x+e.width)-r,height:Math.min(n,e.y+e.height)-i},{mask:o}=e;if(!o)return a;let s=new Uint8Array(a.width*a.height);for(let t=0;t<a.height;t++){let n=(t+i-e.y)*e.width+r-e.x;s.set(o.subarray(n,n+a.width),t*a.width)}return{...a,mask:s}}function a_(e,{width:t,height:n},r){let i=u_({width:t,height:n},r),a=new Uint8Array(i.width*i.height);return a.forEach((o,s)=>{let c=s%i.width,l=Math.floor(s/i.width);r.action===`rotate`&&r.param===270&&(c=i.width-1-c,l=i.height-1-l),a[s]=c<t&&l<n?e[l*t+c]:0}),a}function o_(e,t){let n=e.map(({x:e})=>e),r=e.map(({y:e})=>e),i=Math.min(...n),a=Math.min(...r),o={width:Math.max(...n)-i+1,height:Math.max(...r)-a+1},s=l_(d_(t),u_(o,t));return e.map(({x:e,y:t})=>{let n=s(e-i,t-a);return{x:i+n.x,y:a+n.y}})}function s_(e,t){if(!t_(t))return{...e};let{x:n,y:r,width:i,height:a}=e,o=n+Math.floor(i/2),s=r+Math.floor(a/2);return{x:o-Math.floor(a/2),y:s-Math.floor(i/2),width:a,height:i}}function c_(e,t,n,r){let i=u_(t,n).width,a=l_(n,t);for(let n=0;n<r.length;n++){let o=a(n%i,Math.floor(n/i));r[n]=e[o.y*t.width+o.x]}}function l_(e,{width:t,height:n}){return e.action===`flip`?e.param===`horizontal`?(e,n)=>({x:t-1-e,y:n}):(e,t)=>({x:e,y:n-1-t}):e.param===90?(e,t)=>({x:t,y:n-1-e}):e.param===180?(e,r)=>({x:t-1-e,y:n-1-r}):(e,n)=>({x:t-1-n,y:e})}function u_({width:e,height:t},n){return t_(n)?{width:t,height:e}:{width:e,height:t}}function d_(e){return t_(e)?{action:`rotate`,param:e.param===90?270:90}:e}function f_(e){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var p_=class e{async execute(t){t.selection||K(t);let n=await Gi(t.element,`paint-dialog-flip-and-rotate`);if(!n)return;let r=O(t);r.selection?(e.changeSelection(r,n),k(r.element)):e.changePicture(r,n)}static changeSelection(t,n){let{canvas:r,context:i,history:a,selection:o}=t;if(!o||!i)return;let s=t_(n);!o.pixels&&!s?e.changeAreaPicture(t,n):(!o.pixels&&s&&(a?.commit(),o.mask&&r&&Object.assign(o,i_(o,r))),oc(t,!1),o.pixels&&(o.hidden=void 0,o.mask&&s?e.turnArea(t,n):(o.mask&&=r_(o.mask,o,n),o.path&&=o_(o.path,n),o.pixels=n_(i,o.pixels,n),Object.assign(o,s_(o,n)))))}static changeAreaPicture(e,t){let{canvas:n,context:r,history:i,selection:a}=e;if(!n||!r||!a)return;let{x:o,y:s,width:c,height:l}=i_(a,n),u=r.getImageData(o,s,c,l);r.putImageData(n_(r,u,t),o,s),i?.commit()}static turnArea(e,t){let{context:n,selection:r}=e;n&&r?.pixels&&r.mask&&(r.mask=a_(r.mask,r,t),r.path&&t.action===`rotate`&&t.param===270&&(r.path=o_(r.path,{action:`rotate`,param:180})),r.pixels=n_(n,r.pixels,t),Object.assign(r,s_(r,t)))}static changePicture(e,t){let{canvas:n,context:r,history:i,previewCanvas:a}=e;if(!n||!r||!a||!i)return;let o=n_(r,r.getImageData(0,0,n.width,n.height),t);t_(t)&&(n.width=a.width=o.width,n.height=a.height=o.height),r.putImageData(o,0,0),i.commit()}};function m_(e,t){return e+Math.trunc(e*(t-100)/100)}function h_(e,t){return Math.round(e*w_(t))}function g_(e,t,n){let r=n?e-1:e+1;return Array.from({length:e},(e,n)=>Math.round((r-n)*w_(t)))}function __(e,t,n,r,i){let{width:a,height:o}=y_(t,n,r),s=e.createImageData(a,o),c=C_(s);return S_(c,a,i),b_(C_(t),t.width,c,a,n,r),s}function v_(e,t,n,r){let{width:i,height:a}=y_(t,n,r),o=new Uint8Array(i*a);for(let n=0;n<t.height;n++){let r=n*t.width;o.set(e.subarray(r,r+t.width),n*i)}return o}function y_({width:e,height:t},n,r){let i=h_(n?t:e,r);return n?{width:e+i,height:t}:{width:e,height:t+i}}function b_(e,t,n,r,i,a){let o=e.length/t,s=n.length/r,c=g_(i?o:t,a,i);for(let a=0;a<o;a++)for(let o=0;o<t;o++){let l=i?o+c[a]:o,u=i?a:a+c[o];u<s&&(n[u*r+l]=e[a*t+o])}}function x_(e,t,n){return{x:e.x+Math.trunc((e.width-t)/2),y:e.y+Math.trunc((e.height-n)/2),width:t,height:n}}function S_(e,t,n){let r=({r:e,g:t,b:n})=>new Uint32Array(new Uint8Array([e,t,n,255]).buffer)[0];if(typeof n!=`function`)e.fill(r(n));else for(let i=0;i<e.length;i++)e[i]=r(n(i%t,Math.floor(i/t)))}function C_({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function w_(e){return Math.tan(e*Math.PI/180)}var T_=class e{async execute(t){t.selection||(t.element?.endText?.(),K(t));let n=await Gi(t.element,`paint-dialog-stretch-skew`);if(!n)return;let r=O(t);r.selection?await e.changeSelection(r,n):await e.changePicture(r,n),k(r.element)}static async changeSelection(t,n){let{colors:r,context:i,selection:a}=t;if(!a||!i)return;let o=n.stretchHorizontal?m_(a.width,n.percent):a.width,s=n.stretchHorizontal?a.height:m_(a.height,n.percent);if(o!==a.width||s!==a.height){if(!await e.fits(t,o,s))return;let{stretchHorizontal:r}=n;e.lift(t,!a.mask||!r),sc(t,{...a,width:o,height:s},r)}let{skewHorizontal:c,degrees:l}=n,u=h_(c?a.height:a.width,l);if(!(l>0&&await e.fits(t,a.width+(c?u:0),a.height+(c?0:u)))||(e.lift(t,!c),!a.pixels))return;a.mask&&=v_(a.mask,a,c,l);let d=y_(a.pixels,c,l),f=x_(a,d.width,d.height);a.pixels=__(i,a.pixels,c,l,Ua(r.secondary,t)),a.leftOutWhite=void 0,Object.assign(a,f)}static lift(e,t){let{history:n,selection:r}=e,i=!r?.pixels;t&&i&&n?.commit(),oc(e,!1),r&&(r.hidden=void 0,r.liftedWithoutStep||=i&&!t,r.liftedWithStep||=i&&t)}static async changePicture(t,n){let{canvas:r,colors:i,context:a}=t;if(!r||!a)return;let o=n.stretchHorizontal?m_(r.width,n.percent):r.width,s=n.stretchHorizontal?r.height:m_(r.height,n.percent);if(o!==r.width||s!==r.height){if(!await e.replacePicture(t,o,s,e=>rc(a,e,o,s,t.blackAndWhite)))return;ta({width:o,height:s})}if(n.degrees>0){let{skewHorizontal:o,degrees:s}=n,c=Ua(i.secondary,t),l=h_(o?r.height:r.width,s);await e.replacePicture(t,r.width+(o?l:0),r.height+(o?0:l),e=>__(a,e,o,s,c))}}static async fits({element:e},t,n){return Xi(t,n)?!0:(await Zi(e),!1)}static async replacePicture(t,n,r,i){let{canvas:a,context:o,history:s}=t;if(!a||!o||!await e.fits(t,n,r))return!1;let c=i(o.getImageData(0,0,a.width,a.height));return Eg(t,c.width,c.height),o.putImageData(c,0,0),s?.commit(),!0}},E_={caption:`Flip/Rotate...`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new p_},D_={caption:`Stretch/Skew...`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`,instance:new T_},O_={caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new e_},k_={caption:`Image`,mnemonic:`I`,helpText:``,entries:[E_,D_,O_,{caption:`Attributes...`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new Xg},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new Hg}]},A_=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await Sh(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},j_=class{async execute(e){try{let t=await bh({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer();this.readPalette(n).forEach((e,n)=>t.palette[n]=e),k(t.element)}catch{await Ki(t.element,`${e.name}\nPaint cannot open this file.\nThis file is not in the correct format.`,`warning`,`Paint`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r.slice(0,26)}},M_=class{isChecked({drawOpaque:e}){return e}execute(e){e.drawOpaque=!e.drawOpaque,k(e.element)}};async function N_(e,t,n){let r=Yd(O(e),t,n),i=await Gi(e.element,`paint-dialog-edit-colors`,{color:r.color,customColors:[...O(e).customColors],onCustomColorsChange:t=>{let n=O(e);n.customColors=t,k(n.element)}});if(i){let t=O(e);Xd(t,r,i.color),k(t.element)}}var P_={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors...`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{async execute(e){await N_(e,`menu`)}}},{caption:`Get Colors...`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new j_},{caption:`Save Colors...`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new A_},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new M_}]},F_=class{async execute(e){let t=await Gi(e.element,`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize?(Il(e,t.magnifierSize),k(e.element)):R(e)?.releaseKeys()}},I_=class{canExecute(e){return e.magnifierSize!==4}execute(e){Il(e,4),k(e.element)}},L_=class{canExecute(e){return e.magnifierSize!==1}execute(e){Il(e,1),k(e.element)}},R_=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){if(e.text.showToolbar=!e.text.showToolbar,qc(e),k(e.element),e.view.textToolbar){let t=e.element?.getRootNode();requestAnimationFrame(()=>t?.querySelector(`paint-dialog-text-toolbar`)?.focus())}}},z_=class{async execute(e){let{canvas:t,selection:n}=e;if(!t)return;if(R(e)?.blockKeys(),!n?.pixels||n.hidden){await t.requestFullscreen();return}let{view:r,discard:i}=this.createView(e,t);try{await r.requestFullscreen()}catch(e){throw i(),e}}createView(e,t){let{ownerDocument:n}=t,r=n.createElement(`canvas`);r.width=t.width,r.height=t.height,r.style.imageRendering=`pixelated`;let i=r.getContext(`2d`);i?.drawImage(t,0,0),lc({...e,context:i});let a=!1,o=()=>{n.exitFullscreen().catch(()=>{})},s=e=>{e.repeat||(a=!0,o())},c=()=>{n.removeEventListener(`keydown`,s,!0),n.removeEventListener(`pointerdown`,s,!0),r.remove()};return n.addEventListener(`keydown`,s,!0),n.addEventListener(`pointerdown`,s,!0),r.addEventListener(`fullscreenchange`,()=>{n.fullscreenElement===r?a&&o():c()}),Nn(r,t),n.body.append(r),{view:r,discard:c}}},B_=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,k(e.element)}},V_=class{isChecked({view:{toolBox:e}}){return e}execute(e){fa(e,`toolBox`,!e.view.toolBox),k(e.element)}},H_=class{isChecked({view:{colorBox:e}}){return e}execute(e){fa(e,`colorBox`,!e.view.colorBox),k(e.element)}},U_=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,k(e.element)}},W_={caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new R_},G_=[qg,Bg,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new V_},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new H_},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new B_},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new L_},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new I_},{caption:`Custom...`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new F_},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new U_},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`,instance:new pp}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new z_},W_]},k_,P_,Yg],K_=[Ng,Pg,Fg,Ig,Lg,{separator:!0},Rg,zg,{separator:!0},{...E_,mnemonic:`R`},D_,O_],q_={books:[],topics:[]};function J_(e,t){let n=e.getRootNode().host;for(;n&&n!==t;)n=n.getRootNode().host;return!!n}function Y_(e,t){return t.includes(e)?`app`:J_(e,t[0])?`around`:`outside`}function X_(e,t){let n=S(e);if(!n)return()=>void 0;let r=new WeakSet,i=e=>{r.add(e),t(e,!0)},a=e=>{let i=Y_(n,e.composedPath());i!==`app`&&(i===`outside`?t(e,!1):setTimeout(()=>{r.has(e)||t(e,!1)},0))};return n.addEventListener(`pointerdown`,i,!0),document.addEventListener(`pointerdown`,a,!0),()=>{n.removeEventListener(`pointerdown`,i,!0),document.removeEventListener(`pointerdown`,a,!0)}}function Z_(e){return typeof e==`string`?e:e.map(e=>typeof e==`string`?e:e.term).join(``)}function Q_(e){switch(e.kind){case`paragraph`:return[Z_(e.text)];case`steps`:return e.steps.flatMap((t,n)=>[e.steps.length>1?`${n+1} ${Z_(t.text)}`:Z_(t.text),...(t.bullets??[]).map(Z_)]);case`bullets`:return e.items.map(Z_);case`note`:return[e.heading,...e.items.map(Z_)];case`keys`:return e.rows.map(({keys:e,action:t})=>`${e}\t${Z_(t)}`)}}function $_(e){return[e.heading??e.title,...e.body.flatMap(Q_)]}function e1(e){return e.body.flatMap(e=>{switch(e.kind){case`paragraph`:return[e.text];case`steps`:return e.steps.flatMap(e=>[e.text,...e.bullets??[]]);case`bullets`:case`note`:return[...e.items];case`keys`:return e.rows.map(e=>e.action)}}).flatMap(e=>typeof e==`string`?[]:e.flatMap(e=>typeof e==`string`?[]:e.popup))}function t1(e,t){return e.topics.find(e=>e.id===t)}function n1(e,t){return t.map(t=>t1(e,t)).filter(e=>!!e).sort((e,t)=>r1(e.title,t.title))}function r1(e,t){let n=e.toLocaleLowerCase().localeCompare(t.toLocaleLowerCase());return n===0?e===t?0:e>t?-1:1:n}function i1(e,t,n){let r={ArrowDown:t+1,ArrowUp:t-1,PageDown:Math.max(t,0)+4,PageUp:t-4,Home:0,End:n-1};if(e in r&&n!==0)return Math.min(Math.max(r[e],0),n-1)}function a1(e,t,n){let r=n.toLocaleLowerCase();for(let n=1;n<=e.length;n++){let i=(t+n)%e.length;if(e[i].toLocaleLowerCase().startsWith(r))return i}}function o1(e,t,n){let r=Math.max(0,n-5);return e<t?e:e>=t+5?Math.min(e-5+1,r):Math.min(t,r)}function s1(e){return`entries`in e}function c1(e,t){let n=[],r=(i,a,o)=>{i.forEach((i,s)=>{let c=a?`${a}.${s}`:`${s}`;if(s1(i)){let e=t.has(c);n.push({id:c,level:o,caption:i.title,open:e}),e&&r(i.entries,c,o+1)}else n.push({id:c,level:o,caption:i.caption??t1(e,i.topic)?.title??i.topic,topic:i.topic,open:!1})})};return r(e.books,``,1),n}function l1(e,t){let n=e.books,r;for(let e of t.split(`.`).map(Number)){let t=n[e];r=t&&s1(t)?t:void 0,n=r?.entries??[]}return n.flatMap((n,r)=>s1(n)?[`${t}.${r}`,...l1(e,`${t}.${r}`)]:[])}function u1(e,t){let n=t.split(`.`),r=n.map((e,t)=>n.slice(0,t+1).join(`.`));return c1(e,new Set([...r,...l1(e,t)])).filter(e=>e.id.startsWith(`${t}.`)).flatMap(e=>e.topic?[e.topic]:[])}function d1(e){return e?.topic?`Display`:e?.open?`Close`:`Open`}function f1(e){let t=c1(e,new Set);return{expanded:new Set,selected:t[0]?.id,button:d1(t[0]),topicLine:!!t[0]?.topic,top:0}}function p1(e,t,n){let r=Math.max(0,n-15);return e<t?e:e>=t+15?Math.min(e-15+1,r):Math.min(t,r)}function m1(e,t,n){let r=e[t].level,i=t;for(;e[i+1]&&e[i+1].level>r;)i++;let a=p1(i,n,e.length);return Math.min(a,t)}function h1(e,t,n){let r=n.expanded??t.expanded,i=n.selected??t.selected,a=c1(e,r),o=Math.max(0,a.findIndex(e=>e.id===i)),s=t.button;n.button===`row`?s=d1(a[o]):n.button&&(s=n.button);let c=n.opened?a.findIndex(e=>e.id===n.opened):-1,l=c>=0?m1(a,c,t.top):p1(o,t.top,a.length);return{expanded:r,selected:a[o]?.id,button:s,topicLine:n.topicLine??!!a[o]?.topic,top:l}}function g1(e,t,n){let r=new Set(e);return t.forEach(e=>n?r.add(e):r.delete(e)),r}function _1(e,t,n){let r={ArrowUp:t-1,ArrowDown:t+1,Home:0,End:n-1,PageUp:t-14,PageDown:t+14},i=typeof e==`string`?r[e]:void 0;return i===void 0?void 0:Math.min(Math.max(i,0),n-1)}function v1(e,t,n){if(n.topic)return{state:t,display:n.topic};let r=!n.open;return{state:h1(e,t,{expanded:g1(t.expanded,[n.id],r),button:r?`Close`:`Open`,topicLine:r,opened:r?n.id:void 0})}}function y1(e,t,n){let r=c1(e,t.expanded);if(r.length===0)return{state:t};if(typeof n==`object`&&!(`letter`in n)){let i=`click`in n?n.click:n.doubleClick,a=r.find(e=>e.id===i);if(!a)return{state:t};let o=h1(e,t,{selected:a.id,button:`row`});return`click`in n?{state:o}:v1(e,o,a)}let i=Math.max(0,r.findIndex(e=>e.id===t.selected)),a=_1(n,i,r.length);if(a!==void 0)return{state:h1(e,t,{selected:r[a].id,button:`row`})};if(typeof n==`object`){let a=a1(r.map(e=>e.caption),i,n.letter);return a===void 0?{state:t}:{state:h1(e,t,{selected:r[a].id,button:`row`})}}return C1(e,t,r,i,n)??{state:t}}function b1(e,t,n,r=0){return n&&n.level>r?{state:h1(e,t,{selected:n.id,button:`row`})}:void 0}function x1(e,t,n,r,i){return{state:h1(e,t,{expanded:g1(t.expanded,r,!0),button:i,opened:n.id})}}function S1(e,t,n,r){return{state:h1(e,t,{expanded:g1(t.expanded,[n.id],!1),button:r})}}function C1(e,t,n,r,i){let a=n[r],o=a.topic?void 0:a;switch(i){case`Enter`:return v1(e,t,a);case`ArrowRight`:return o?.open?b1(e,t,n[r+1],a.level):o&&x1(e,t,o,[o.id]);case`ArrowLeft`:{let i=n.slice(0,r).reverse().find(e=>e.level<a.level);return o?.open?S1(e,t,o):b1(e,t,i)}default:return o&&w1(e,t,o,i)}}function w1(e,t,n,r){switch(r){case`plus`:return n.open?void 0:x1(e,t,n,[n.id]);case`star`:return x1(e,t,n,[n.id,...l1(e,n.id)]);case`minus`:return n.open?S1(e,t,n):void 0;case`open`:return t.button===`Open`?x1(e,t,n,[n.id],`Close`):void 0;case`close`:return t.button===`Close`?S1(e,t,n,`Open`):void 0;default:return}}var T1={text:``,selected:-1,top:0};function E1(e){let t=new Map;for(let n of e.topics)for(let{entry:e,subentry:r}of n.keywords){let i=e.toLocaleLowerCase(),a=t.get(i)??{entry:e,topics:[],subentries:new Map};if(t.set(i,a),r){let e=r.toLocaleLowerCase(),t=a.subentries.get(e)??{subentry:r,topics:[]};a.subentries.set(e,t),D1(t.topics,n.id)}else D1(a.topics,n.id)}return[...t.values()].sort((e,t)=>r1(e.entry,t.entry)).flatMap(({entry:e,topics:t,subentries:n})=>[{entry:e,topics:t},...[...n.values()].sort((e,t)=>r1(e.subentry,t.subentry)).map(t=>({entry:e,...t}))])}function D1(e,t){e.includes(t)||e.push(t)}function O1({entry:e,subentry:t}){return t?`${e}, ${t}`:e}function k1(e,t){return Math.min(Math.max(e-1,0),Math.max(t-17,0))}function A1(e,t){if(e.length===0)return{text:t,selected:-1,top:0};if(t===``)return{text:t,selected:0,top:0};let n=t.toLocaleLowerCase(),r=e.map(e=>O1(e).toLocaleLowerCase()),i=r.findIndex(e=>e.startsWith(n));if(i<0){let e=r.filter(e=>e<n).length;i=Math.max(e-1,0)}return{text:t,selected:i,top:k1(i,e.length)}}function j1(e,t,n){let r={ArrowDown:1,ArrowUp:-1,PageDown:16,PageUp:-16}[n];if(r!==void 0&&e.length!==0)return M1(e,t,t.selected<0?0:Math.min(Math.max(t.selected+r,0),e.length-1))}function M1(e,t,n){let r=t.top;return n<r?r=n:n>=r+17&&(r=n-17+1),{text:O1(e[n]),selected:n,top:r}}function N1(e,{text:t,selected:n}){let r=t.trim().toLocaleLowerCase();if(!r)return{kind:`none`};let i=e[n],a=i&&O1(i).toLocaleLowerCase().startsWith(r)?i:void 0,o=e.find(e=>O1(e).toLocaleLowerCase()===r)??a;return o?o.topics.length===0?{kind:`none`}:o.topics.length===1?{kind:`topic`,topic:o.topics[0]}:{kind:`choose`,topics:o.topics}:{kind:`not-found`}}var P1=[`contents`,`index`,`find`];function F1(e,t){return P1[P1.indexOf(e)+(t?-1:1)]}var I1=18;function L1({x:e,y:t}){return{x:e,y:t-I1}}var R1={x:200,y:50};function z1(e){return e?{width:443,height:443}:{width:434,height:428}}function B1(e,t,n){let r={Open:`O`,Close:`l`,Display:`D`},i=e===`contents`?t:`Display`;return[{caption:i,mnemonic:r[i],disabled:e!==`index`&&!n},{caption:`Print...`,mnemonic:`P`,disabled:e!==`contents`||!n}]}var V1=`paint.helpTopicsTab`;function H1(e=D()){try{let t=e?.getItem(V1);return P1.find(e=>e===t)??`contents`}catch{return`contents`}}function U1(e,t=D()){try{t?.setItem(V1,e)}catch{}}var W1={x:27,y:126},G1={width:294,height:238},K1={place:{x:510,y:59},width:281,maxHeight:508,textTop:46,textBottom:6};function q1(e,t=1/0){let n=K1.textTop+e+K1.textBottom;return Math.max(K1.textTop+K1.textBottom,Math.min(n,K1.maxHeight,t))}function J1(e,t){return{x:Math.max(t.x,Math.min(e.x,t.x+t.width-e.width)),y:Math.max(t.y,Math.min(e.y,t.y+t.height-e.height))}}function Y1(e,t){return[...e,t]}function X1(e){return e.length>1?e.slice(0,-1):void 0}function Z1(e,t){let n=H1(t);return{tab:n,findShown:n===`find`,contents:f1(e),index:{...T1},findText:``,findTopic:0,history:[]}}function Q1(e,t){let n=e.indexOf(t);return e.slice(0,n<0?e.length:n).some(e=>!e.disabled&&!e.hasAttribute?.(`aria-disabled`)&&(e.localName===`input`||e.localName===`paint-button`||(e.tabIndex??-1)>=0))}var $1=o`
  .list-frame {
    box-sizing: border-box;
    border: 2px solid transparent;
    background: ${rd}, white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
    color: black;
    display: flex;
    overflow: hidden;
  }

  .list-frame:focus {
    outline: none;
  }

  .list-inside {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .list-frame paint-scroll-bar {
    width: 16px;
    flex: none;
  }

  .list-frame .row {
    box-sizing: border-box;
    height: 13px;
    line-height: 13px;
    padding-left: 3px;
    white-space: nowrap;
    border: 1px solid transparent;
    border-left-width: 0;
    border-right-width: 0;
  }

  .list-frame .row.selected {
    background-color: var(--highlight);
    color: var(--highlight-text);
  }

  .list-frame:focus .row.selected {
    border-color: rgb(255 255 127);
    border-style: dotted;
    border-left-width: 1px;
    border-right-width: 1px;
    padding-left: 2px;
  }
`;function e0(e){return e===`touch`}function t0(e=window,t=setTimeout,n=()=>!0){let r={capture:!0},i=()=>{e.removeEventListener(`click`,a,r),e.removeEventListener(`pointerdown`,i,r),e.removeEventListener(`keydown`,i,r)},a=e=>{n(e)&&(e.preventDefault(),e.stopImmediatePropagation(),i())};e.addEventListener(`click`,a,r),e.addEventListener(`pointerdown`,i,r),e.addEventListener(`keydown`,i,r),t(i,500)}function n0(e,t,n=window){if(e===void 0)return;let r={capture:!0},i=()=>{n.removeEventListener(`pointerup`,a,r),n.removeEventListener(`pointercancel`,a,r),n.removeEventListener(`pointerdown`,i,r)},a=n=>{n.pointerId===e&&(i(),n.type===`pointerup`&&t())};n.addEventListener(`pointerup`,a,r),n.addEventListener(`pointercancel`,a,r),n.addEventListener(`pointerdown`,i,r)}function r0({clientX:e,clientY:t},{left:n,top:r,right:i,bottom:a}){return e>=n&&e<i&&t>=r&&t<a}function i0(e,t,n){return e===`pointerup`&&t&&!n}function a0(){t0(window,setTimeout,e=>e.isTrusted)}var o0=class extends _{static get styles(){return o`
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

        /* A finger on it is followed, see pressByFinger(). */
        touch-action: none;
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
       *
       * A finger draws it the same way, see pressByFinger(): pushed while it
       * lies on the button that has the focus, at rest while it is off it.
       */
      :host(:focus:active:hover:not([touch])),
      :host(:focus[touch='in']),
      :host([pushed]) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
        box-shadow: none;
      }

      :host(:focus:active:hover:not([touch])) div.inline-border,
      :host(:focus[touch='in']) div.inline-border,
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
      :host(:focus:active:hover:not([touch])) div.focus-border,
      :host(:focus[touch='in']) div.focus-border,
      :host([pushed]) div.focus-border {
        padding: 2px 0 0 2px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `}get spaceHeld(){return this.hasAttribute(`pushed`)}constructor(){super(),this.pressLost=!1,this.addEventListener(`keydown`,e=>{[`Enter`,`NumpadEnter`].includes(e.code)?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):e.code===`Space`&&(e.preventDefault(),this.toggleAttribute(`pushed`,!this.matches(`:active`)))}),this.addEventListener(`keyup`,e=>{e.code===`Space`&&this.spaceHeld?(e.preventDefault(),this.forgetSpace(),this.dispatchEvent(new MouseEvent(`click`))):ft(e.key)&&this.forgetSpace()}),this.addEventListener(`blur`,()=>{this.forgetSpace(),this.pressLost=this.matches(`:active`)||this.touchId!==void 0}),this.addEventListener(`pointerdown`,e=>{(e.pointerType!==`touch`||this.touchId===void 0)&&(this.pressLost=dt(this.getRootNode(),this),this.pressByFinger(e))}),this.addEventListener(`pointermove`,e=>this.followFinger(e)),this.addEventListener(`touchmove`,e=>{this.touchId!==void 0&&e.preventDefault()},{passive:!1});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])this.addEventListener(e,e=>this.releaseFinger(e));this.addEventListener(`click`,e=>{this.pressLost&&e.isTrusted&&e.stopImmediatePropagation(),this.pressLost=!1},{capture:!0})}pressByFinger(e){e.pointerType===`touch`&&e.button===0&&this.touchId===void 0&&(e.preventDefault(),this.touchId=e.pointerId,this.setPointerCapture?.(e.pointerId),this.pressLost||this.focus(),this.followFinger(e))}followFinger(e){if(e.pointerId===this.touchId){let t=r0(e,this.getBoundingClientRect());this.setAttribute(`touch`,t?`in`:`out`)}}releaseFinger(e){if(e.pointerId!==this.touchId)return;this.followFinger(e);let t=i0(e.type,this.getAttribute(`touch`)===`in`,this.pressLost);this.touchId=void 0,this.removeAttribute(`touch`),e.type!==`pointercancel`&&(t&&this.dispatchEvent(new MouseEvent(`click`)),this.pressLost=!1,a0())}disconnectedCallback(){super.disconnectedCallback(),n0(this.touchId,a0),this.touchId=void 0,this.removeAttribute(`touch`)}forgetSpace(){this.removeAttribute(`pushed`)}render(){return h` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};o0=N([v(`paint-button`)],o0);var s0=class extends _{constructor(...e){super(...e),this.topics=[],this.place={x:0,y:0},this.selected=0}static get styles(){return[$1,o`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .line {
          left: 11px;
          top: 9px;
          white-space: nowrap;
        }

        .list-frame {
          left: 11px;
          top: 33px;
          width: 267px;
          height: 135px;
        }

        /* A wider text is cut at the edges, whatever the font. */
        paint-button {
          white-space: nowrap;
          overflow: hidden;
          top: 179px;
          width: 75px;
          height: 23px;
        }

        span.mnemonic {
          text-decoration: underline;
        }
      `]}firstUpdated(e){super.firstUpdated(e);let t=this.shadowRoot?.querySelector(`paint-window`);t&&(t.position={...this.place},t.updateComplete.then(()=>this.shadowRoot?.querySelector(`.list-frame`)?.focus()))}updated(e){super.updated(e),this.markDefaultButton()}markDefaultButton(){this.shadowRoot&&ct(this.shadowRoot)}close(e){this.dispatchEvent(new CustomEvent(`help-choose`,{detail:e}))}display(){this.close(this.topics[this.selected]?.id)}onWindowMouseDown(e){let t=e.currentTarget;if(!Q1(e.composedPath(),t)){e.preventDefault();let t=this.shadowRoot;t?.activeElement||t?.querySelector(`.list-frame`)?.focus()}}onKeyDown(e){let t=e.composedPath()[0];if(e.stopPropagation(),e.key===`Escape`)e.preventDefault(),this.close();else if(e.key===`Enter`&&t.localName!==`paint-button`||e.altKey&&pt(e)===`d`)e.preventDefault(),this.display();else if(e.key===`Tab`){e.preventDefault();let t=this.shadowRoot;$e([...t?.querySelectorAll(`[tabindex="0"]`)??[]],t?.activeElement,e.shiftKey?-1:1)?.focus()}else if(e.key===`ArrowDown`||e.key===`ArrowUp`){e.preventDefault();let t=e.key===`ArrowDown`?1:-1;this.selected=Math.min(Math.max(this.selected+t,0),this.topics.length-1)}}render(){let{width:e,height:t}=G1,n=this.shadowRoot?.querySelector(`paint-window`)?.position??this.place;return h`<paint-window
      modeless
      help
      close
      caption="Topics Found"
      style="${T({transform:`translate(${n.x}px, ${n.y}px)`,width:`${e}px`,height:`${t}px`})}"
      @close="${()=>this.close()}"
      @keydown="${this.onKeyDown}"
      @mousedown="${this.onWindowMouseDown}"
      @focusin="${this.markDefaultButton}"
    >
      <div
        class="content"
        style="${T({width:`${e-6}px`,height:`${t-25}px`})}"
      >
        <div class="line">Click a topic, then click Display.</div>
        <div
          class="list-frame"
          role="listbox"
          aria-label="Topics Found"
          aria-activedescendant="${F(this.topics[this.selected]?`topic-${this.selected}`:void 0)}"
          tabindex="0"
        >
          <div class="list-inside">
            ${this.topics.map((e,t)=>h`<div
                  class="row ${t===this.selected?`selected`:``}"
                  id="topic-${t}"
                  role="option"
                  aria-selected="${t===this.selected}"
                  @pointerdown="${()=>this.selected=t}"
                  @dblclick="${()=>this.display()}"
                >
                  ${e.title}
                </div>`)}
          </div>
        </div>
        <paint-button
          style="${T({left:`122px`})}"
          tabindex="0"
          @click="${()=>this.display()}"
          >${P(`Display`,`D`)}</paint-button
        >
        <paint-button
          style="${T({left:`203px`})}"
          tabindex="0"
          @click="${()=>this.close()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`}};N([y({attribute:!1})],s0.prototype,`topics`,void 0),N([y({attribute:!1})],s0.prototype,`place`,void 0),N([b()],s0.prototype,`selected`,void 0),s0=N([v(`paint-dialog-help-chooser`)],s0);function c0({clicks:e,pointers:t},n,r=setTimeout){let i={capture:!0},a=!1,o=e=>e.pointerId===n,s=e=>{a&&e.isTrusted&&(e.preventDefault(),e.stopImmediatePropagation(),u())},c=e=>{o(e)&&!a&&(a=!0,r(u,500))},l=e=>{o(e)&&u()};function u(){e.removeEventListener(`click`,s,i),t.removeEventListener(`pointerup`,c,i),t.removeEventListener(`pointercancel`,l,i),t.removeEventListener(`pointerdown`,u,i),t.removeEventListener(`keydown`,u,i)}return e.addEventListener(`click`,s,i),t.addEventListener(`pointerup`,c,i),t.addEventListener(`pointercancel`,l,i),t.addEventListener(`pointerdown`,u,i),t.addEventListener(`keydown`,u,i),u}function l0(e,t){return{Escape:`close`,Tab:`next`,Enter:`activate`,ArrowDown:`line-down`,ArrowUp:`line-up`,PageDown:`page-down`,PageUp:`page-up`,Home:`start`,End:`end`}[e]??(t===void 0?void 0:{b:`back`,t:`topics`,o:`options`}[t])}function u0(e,t,n){let r={width:t.width+6,height:t.height+6},i=e.x+e.width/2;return{...J1({x:Math.round(i-r.width/2),y:e.y+e.height,...r},n),...t}}var d0={across:2,along:2};function f0(e,t,n){return Math.round(e*t/n)}function p0(e,t,n,r){let i={position:e/r,visible:Math.floor(t/r),content:Math.ceil(n/r)};return n>t&&e>=n-t-.5?{...i,position:m0(i)}:i}function m0({visible:e,content:t}){return Math.max(0,t-e)}function h0(e,t){let n=m0(t);return Number.isFinite(e)?Math.min(n,Math.max(0,Math.round(e))):e>0?n:0}function g0(e){return Math.max(0,Math.min(16,Math.floor(e/2)))}function _0(e,t){let n=m0(t);if(n===0||e<8)return;let r=Math.max(8,f0(e,t.visible,t.content)),i=h0(t.position,t);return{offset:f0(e-r,i,n),length:r}}function v0(e,t,n,r){let i=t-n;return i<=0?0:f0(Math.min(i,Math.max(0,e)),m0(r),i)}function y0({visible:e}){return Math.max(1,Math.floor(e/4))}function b0(e){return 4*y0(e)}var x0=1,S0=2;function C0(e,t,n){return t===x0?e*16:t===S0?e*Math.max(16,n-16):e}function w0(e,{position:t,maxPosition:n}){return e>0?Math.ceil(t)<n:e<0&&Math.floor(t)>0}function T0(e,t){let n=[e,t];if(n.some(({moved:e})=>e!==0)){let n=({asked:e,moved:t})=>Math.abs(e-t)<1?e-t:0;return{prevents:!0,remainder:{x:n(e),y:n(t)}}}return n.every(({asked:e})=>Math.abs(e)<1)&&n.some(e=>w0(e.asked||e.delta,e))?{prevents:!0,remainder:{x:e.asked,y:t.asked}}:{prevents:!1,remainder:{x:0,y:0}}}function E0(e,t,n){let[r,i]=t?[`ArrowUp`,`ArrowDown`]:[`ArrowLeft`,`ArrowRight`],a={[r]:-y0(n),[i]:y0(n),PageUp:-b0(n),PageDown:b0(n),Home:-1/0,End:1/0};return e in a?h0(n.position+a[e],n):void 0}function D0(e,t){return e<t.offset?-1:+(e>=t.offset+t.length)}function O0(e,t,n,r){let i=n>e,a=r>t-(i?16:0);return i=n>e-(a?16:0),a=r>t-(i?16:0),{horizontal:i,vertical:a}}var k0=400,A0=60,q=class extends _{constructor(...e){super(...e),this.orientation=`vertical`,this.position=0,this.visible=0,this.content=0,this.frozen=!1,this.length=0,this.resizeObserver=new ResizeObserver(([e])=>{let{width:t,height:n}=e.contentRect;this.length=Math.round(this.isVertical?n:t)}),this.onPointerDown=e=>{if(e.preventDefault(),e.button!==0||this.pressedPart||this.frozen)return;this.pointerId=e.pointerId,this.setPointerCapture(e.pointerId),this.pointer=this.getPointer(e);let t=this.getPart(this.pointer.along);if(this.pressedPart=t,t===`thumb`){let e=_0(this.trackLength,this.metrics);this.drag={pointer:this.pointer.along,offset:e?.offset??0,position:this.position}}else this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),k0)},this.onPointerMove=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),e.buttons&1?(this.pointer=this.getPointer(e),this.drag&&this.moveThumb(this.drag,this.pointer)):this.endPress())},this.onPointerUp=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),this.endPress())},this.onKeyDown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||this.frozen)return;let t=E0(e.key,this.isVertical,this.metrics);t!==void 0&&(e.preventDefault(),e.stopPropagation(),this.requestPosition(t))},this.onContextMenu=e=>{e.preventDefault()}}static get styles(){return o`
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
    `}get isVertical(){return this.orientation===`vertical`}get metrics(){let{position:e,visible:t,content:n}=this;return{position:e,visible:t,content:n}}get arrowLength(){return g0(this.length)}get trackLength(){return Math.max(0,this.length-2*this.arrowLength)}get thumb(){if(this.frozen)return;let e=_0(this.trackLength,this.metrics);return e&&this.dragOffset!==void 0?{...e,offset:this.dragOffset}:e}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`scrollbar`),this.tabIndex=0,this.resizeObserver.observe(this),this.addEventListener(`keydown`,this.onKeyDown),this.addEventListener(`pointerdown`,this.onPointerDown),this.addEventListener(`pointermove`,this.onPointerMove),this.addEventListener(`pointerup`,this.onPointerUp),this.addEventListener(`pointercancel`,this.onPointerUp),this.addEventListener(`lostpointercapture`,this.onPointerUp),this.addEventListener(`contextmenu`,this.onContextMenu)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),this.endPress()}updated(e){e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation),this.setAttribute(`aria-valuemin`,`0`),this.setAttribute(`aria-valuemax`,`${m0(this.metrics)}`),this.setAttribute(`aria-valuenow`,`${h0(this.position,this.metrics)}`)}render(){let e=this.isVertical;return h`
      ${this.renderButton(`start`,e?`M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z`:`M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z`)}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(`end`,e?`M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z`:`M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z`)}
    `}renderButton(e,t){let n=T({[this.isVertical?`height`:`width`]:`${this.arrowLength}px`});return h`
      <div class="button ${this.pressedPart===e&&this.isPressOver(e)?`pressed`:``}" style="${n}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="${t}" />
        </svg>
      </div>
    `}renderThumb(){let{thumb:e}=this;return e?h`<div
      class="thumb"
      style="${T(this.getTrackSpan(e.offset,e.length))}"
    ></div>`:h``}renderHeldTrack(){let{pressedPart:e,thumb:t}=this;return!t||e!==`track-before`&&e!==`track-after`||!this.isPressOver(e)?h``:h`<div class="held-track" style="${T(e===`track-before`?this.getTrackSpan(0,t.offset):this.getTrackSpan(t.offset+t.length,this.trackLength-t.offset-t.length))}"></div>`}getTrackSpan(e,t){return this.isVertical?{top:`${e}px`,height:`${t}px`}:{left:`${e}px`,width:`${t}px`}}getPart(e){let{arrowLength:t}=this;if(e<t)return`start`;if(e>=this.length-t)return`end`;let n=_0(this.trackLength,this.metrics),r=n?D0(e-t,n):0;return r===0?n?`thumb`:`track-after`:r<0?`track-before`:`track-after`}isPressOver(e){let{pointer:t}=this;return t?t.across>=0&&t.across<16&&t.along>=0&&t.along<this.length&&this.getPart(t.along)===e:!1}getPointer({clientX:e,clientY:t}){let{left:n,top:r}=this.getBoundingClientRect(),i=e-n,a=t-r;return this.isVertical?{along:a,across:i}:{along:i,across:a}}repeat(){this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),A0)}step(){let{pressedPart:e}=this;if(!e||!this.isPressOver(e))return;let t=e===`start`||e===`end`?this.arrowStep??y0(this.metrics):b0(this.metrics),n=e===`start`||e===`track-before`;this.requestPosition(this.position+(n?-t:t))}moveThumb(e,t){let n=_0(this.trackLength,this.metrics);if(!n)return;let r=d0.across*16,i=d0.along*16;if(!(t.across>=-r&&t.across<16+r&&t.along>=-i&&t.along<this.length+i)){this.dragOffset=e.offset,this.restorePosition(e.position);return}let a=this.trackLength-n.length,o=e.offset+t.along-e.pointer;this.dragOffset=Math.min(a,Math.max(0,Math.round(o))),this.dragOffset===e.offset?this.restorePosition(e.position):this.requestPosition(v0(this.dragOffset,this.trackLength,n.length,this.metrics))}endPress(){clearTimeout(this.repeatTimer),this.repeatTimer=void 0,this.pressedPart=void 0,this.pointer=void 0,this.drag=void 0,this.dragOffset=void 0;let{pointerId:e}=this;this.pointerId=void 0,e!==void 0&&this.hasPointerCapture(e)&&this.releasePointerCapture(e)}requestPosition(e){this.restorePosition(h0(e,this.metrics))}restorePosition(e){e!==this.position&&this.dispatchEvent(new CustomEvent(`scroll-position`,{detail:e}))}};N([y({reflect:!0})],q.prototype,`orientation`,void 0),N([y({attribute:!1})],q.prototype,`position`,void 0),N([y({attribute:!1})],q.prototype,`visible`,void 0),N([y({attribute:!1})],q.prototype,`content`,void 0),N([y({type:Boolean,reflect:!0})],q.prototype,`frozen`,void 0),N([y({attribute:!1})],q.prototype,`arrowStep`,void 0),N([b()],q.prototype,`length`,void 0),N([b()],q.prototype,`pressedPart`,void 0),N([b()],q.prototype,`pointer`,void 0),N([b()],q.prototype,`dragOffset`,void 0),q=N([v(`paint-scroll-bar`)],q);var j0,M0=15,J=class extends _{static{j0=this}constructor(...e){super(...e),this.canGoBack=!1,this.active=!1,this.maximized=!1,this.printed=[],this.box={x:0,y:0,width:0,height:0},this.room={x:0,y:0,width:0,height:0},this.textTop=0,this.textHeight=0,this.resizeObserver=new ResizeObserver(()=>this.measureText()),this.measureLater=()=>this.measureText()}static get styles(){return o`
      [slot='icon'] {
        display: flex;
      }

      paint-window {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        /* Below the menus, which open over it, as the thumbnail. */
        z-index: calc(var(--z-index-menu) - 1);
      }

      /*
       * Measured in Windows 95 Paint: inside the frame a sunken edge, grey
       * and black above and left, the light edge colour and white below
       * and right.
       */
      .client {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        padding: 2px;
      }

      /*
       * The bar's black bottom line is the last row of its push buttons.
       */
      .bar {
        display: flex;
        height: 20px;
        flex: none;
        border-bottom: 1px solid var(--button-darker);
        background-color: var(--button-face);
      }

      /* A wider text is cut at the edges, whatever the font. */
      .bar button {
        box-sizing: border-box;
        width: 65px;
        height: 21px;
        white-space: nowrap;
        overflow: hidden;
        margin: 0;
        padding: 0;
        border: 0;
        font: inherit;
        color: var(--button-text);
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      .bar button:active:hover {
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-light),
          inset 2px 2px var(--button-dark);
        padding: 2px 0 0 2px;
      }

      .bar button:focus {
        outline: none;
      }

      .bar button:disabled {
        color: var(--disabled-text);
        text-shadow: 1px 1px var(--disabled-text-backdrop);
      }

      span.mnemonic {
        text-decoration: underline;
      }

      .area {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        background-color: rgb(255 255 226);
        color: black;
      }

      .text {
        line-height: ${M0}px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        cursor: text;
      }

      .text:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint: the text ends 19 rows below the last
       * line's baseline, whatever the last block is (11 topics), 18 below
       * the caption of Related Topics. The space is the body's padding
       * under the last line: the last block keeps no space of its own
       * below it.
       */
      .body {
        padding: 8px 10px 15px 16px;
      }

      .body > :last-child > li:last-child,
      .body > :last-child > li:last-child > ul:last-child > li:last-child {
        margin-bottom: 0;
      }

      .body > table:last-child tr:last-child td {
        padding-bottom: 0;
      }

      .body > * {
        margin: 0;
      }

      .title,
      .heading {
        font-weight: bold;
      }

      .title {
        margin-bottom: 7px;
      }

      .heading {
        margin-top: 8px;
        margin-bottom: 5px;
      }

      p,
      li {
        margin: 0 0 3px;
      }

      ol,
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        position: relative;
        padding-left: 13px;
      }

      li::before {
        position: absolute;
        left: 0;
      }

      ol.steps > li {
        counter-increment: step;
      }

      ol.steps > li::before {
        content: counter(step);
        left: 1px;
      }

      ol.single > li::before {
        content: '';
        bottom: 4px;
        border: 4px solid transparent;
        border-left: 4px solid black;
        border-right-width: 0;
      }

      ul > li::before,
      ul.inner > li::before {
        content: '';
        width: 3px;
        height: 3px;
        background-color: black;
        bottom: 5px;
      }

      ul.inner {
        margin-top: 3px;
      }

      table.keys {
        border-collapse: collapse;
      }

      table.keys td {
        padding: 0 12px 3px 0;
        vertical-align: top;
      }

      /*
       * The underline is drawn as dashes of 2 pixels with gaps of 2, from
       * the term's first pixel, on the last row of its box: 2 rows below
       * the baseline in the application's font.
       */
      .term {
        color: rgb(0 128 0);
        cursor: pointer;
        background: linear-gradient(to right, currentColor 2px, transparent 0)
          left bottom / 4px 1px repeat-x;
      }

      .term:focus,
      .related:focus {
        outline: none;
        background-color: rgb(0 0 29);
        color: rgb(255 127 255);
      }

      /*
       * Measured in Windows 95 Paint: the line 15 rows below the last
       * line's baseline, from one column left of the text to 10 columns
       * from the text's right edge; the button's top 5 rows below the line,
       * the caption's baseline on the button's last row.
       */
      .rule {
        margin: 10px 0 0 -1px;
        border-top: 1px solid black;
        padding: 4px 0 0 1px;
        display: flex;
        align-items: flex-start;
        gap: 4px;
      }

      .rule span {
        position: relative;
        top: 1px;
      }

      .related {
        box-sizing: border-box;
        width: 12px;
        height: 12px;
        margin: 0;
        padding: 0;
        border: 0;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      paint-scroll-bar {
        width: 16px;
        flex: none;
      }

      .printed {
        display: none;
      }

      /*
       * Each printed topic of a book begins a page where the page around
       * the application lets the text run over pages, as the application's
       * own page does. Not measured: the measuring machine had no printer.
       */
      @media print {
        paint-window,
        .popup,
        .popup-shadow,
        paint-context-menu {
          display: none;
        }

        .printed {
          display: block;
          line-height: 15px;
          color: black;
          background-color: white;
        }

        .printed .body + .body {
          break-before: page;
        }
      }

      /*
       * Measured in Windows 95 Paint: a pop-up looks as the help windows of
       * the dialogs, but light yellow (255, 255, 226) inside; its lines lie
       * 15 pixels apart, 5 more between paragraphs.
       */
      .popup,
      .popup-shadow {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        z-index: calc(var(--z-index-menu) - 1);
      }

      .popup {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 226);
        color: black;
        padding: 7px 0 0 18px;
        line-height: 15px;
        white-space: nowrap;
      }

      .popup p {
        margin: 0 0 5px;
        white-space: pre;
      }

      .popup-shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
      }
    `}connectedCallback(){super.connectedCallback(),document.fonts?.addEventListener(`loadingdone`,this.measureLater),this.stopListening=X_(this,e=>this.onPress(e)),this.hasUpdated&&this.body&&this.resizeObserver.observe(this.body)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),document.fonts?.removeEventListener(`loadingdone`,this.measureLater),this.stopListening?.(),this.stopSwallowingClick?.()}firstUpdated(e){super.firstUpdated(e),this.body&&this.resizeObserver.observe(this.body);let t=this.getWindow();t&&(t.position={x:this.box.x,y:this.box.y})}getPlace(){let{x:e,y:t}=this.box;return{...this.getWindow()?.position??{x:e,y:t}}}getWindow(){return this.shadowRoot?.querySelector(`paint-window`)}willUpdate(e){let t=e.get(`box`),{x:n,y:r}=this.box,i=this.getWindow();i&&e.has(`box`)&&(t?.x!==n||t?.y!==r)&&(i.position={x:n,y:r}),e.has(`topic`)&&(this.textTop=0,this.popup=void 0)}async takeFocus(){await this.updateComplete,await this.getWindow()?.updateComplete,this.text?.focus({preventScroll:!0})}measureText(){let e=Math.ceil(this.body?.scrollHeight??0);e!==this.textHeight&&(this.textHeight=e,this.request({kind:`text-height`,height:e}))}request(e){this.dispatchEvent(new CustomEvent(`help-topic`,{detail:e}))}scrollText(e){let t=this.text?.clientHeight??0;this.textTop=Math.max(0,Math.min(e,Math.max(0,this.textHeight-t)))}onKeyDown(e){if(this.menuPosition)return;if(this.popup){[`Shift`,`Control`,`Alt`,`Meta`].includes(e.key)||(e.preventDefault(),this.popup=void 0);return}let t=e.composedPath()[0],n=l0(e.key,pt(e)),r=this.text?.clientHeight??0,i=M0;n===`next`&&e.shiftKey?(e.preventDefault(),this.focusHotspot(-1)):n&&(e.preventDefault(),{close:()=>this.request({kind:`close`}),back:()=>this.canGoBack&&this.request({kind:`back`}),topics:()=>this.request({kind:`topics`}),options:()=>this.openOptions(),next:()=>this.focusHotspot(1),previous:()=>this.focusHotspot(-1),activate:()=>t.click?.(),"line-down":()=>this.scrollText(this.textTop+i),"line-up":()=>this.scrollText(this.textTop-i),"page-down":()=>this.scrollText(this.textTop+r),"page-up":()=>this.scrollText(this.textTop-r),start:()=>this.scrollText(0),end:()=>this.scrollText(this.textHeight)}[n]())}focusHotspot(e){let t=this.shadowRoot;$e([...t?.querySelectorAll(`.term, .related`)??[]],t?.activeElement,e)?.focus()}showPopup(e,t){let n=this.getMeasure(),r=e.popup.map(e=>Np(e,n)),i=Fp(r.flat().map(n),M0);i.height+=5*Math.max(0,r.length-1);let a=S(this),o=(a&&er(a))??ar,s=t.getBoundingClientRect();this.popup={lines:r,box:u0(Qn({x:s.left,y:s.top,width:s.width,height:s.height},o),i,this.room)}}getMeasure(){j0.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=j0.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this);return e?(e.font=`${t} ${n} ${r} ${i}`,t=>e.measureText(t).width):e=>e.length*Number.parseFloat(r)*.5}onPress(e){this.stopSwallowingClick?.(),this.stopSwallowingClick=void 0,this.popup&&(this.popup=void 0,e.composedPath().includes(this)&&(e.preventDefault(),e.stopPropagation(),this.stopSwallowingClick=c0({clicks:this,pointers:document},e.pointerId)))}onWindowMouseDown(e){let t=e.currentTarget;Q1(e.composedPath(),t)||(e.preventDefault(),this.shadowRoot?.activeElement||this.takeFocus())}openOptions(){let e=this.optionsButton?.getBoundingClientRect();e&&(this.menuPosition={x:e.left+5,y:e.top+5})}getOptionsEntries(){return[{caption:`Annotate...`,mnemonic:`A`,helpText:``},{caption:`Copy`,mnemonic:`C`,helpText:``,instance:{execute:()=>this.request({kind:`copy`})}},{caption:`Print Topic...`,mnemonic:`P`,helpText:``,instance:{execute:()=>this.request({kind:`print`})}},{caption:`Font`,mnemonic:`F`,helpText:``},{caption:`Keep Help on Top`,mnemonic:`K`,helpText:``},{caption:`Use System Colors`,mnemonic:`U`,helpText:``}]}onContextMenu(e){e.preventDefault(),this.popup=void 0,this.menuPosition={x:e.clientX,y:e.clientY}}renderText(e){return typeof e==`string`?h`${e}`:h`${e.map(e=>typeof e==`string`?e:h`<span
            class="term"
            tabindex="-1"
            role="button"
            @click="${t=>this.showPopup(e,t.currentTarget)}"
            >${e.term}</span
          >`)}`}renderBlock(e){switch(e.kind){case`paragraph`:return h`<p>${this.renderText(e.text)}</p>`;case`steps`:return h`<ol class="${e.steps.length>1?`steps`:`single`}">
          ${e.steps.map(e=>h`<li>
                ${this.renderText(e.text)}
                ${e.bullets?.length?h`<ul class="inner">
                        ${e.bullets.map(e=>h`<li>${this.renderText(e)}</li>`)}
                      </ul>`:g}
              </li>`)}
        </ol>`;case`bullets`:return h`<ul>
          ${e.items.map(e=>h`<li>${this.renderText(e)}</li>`)}
        </ul>`;case`note`:return h`<p class="heading">${e.heading}</p>
          <ul>
            ${e.items.map(e=>h`<li>${this.renderText(e)}</li>`)}
          </ul>`;case`keys`:return h`<table class="keys">
          ${e.rows.map(e=>h`<tr>
                <td>${e.keys}</td>
                <td>${this.renderText(e.action)}</td>
              </tr>`)}
        </table>`}}renderTopic(e){return h`<p class="title">${e.heading??e.title}</p>
      ${e.body.map(e=>this.renderBlock(e))}
      ${e.related?.length?h`<div class="rule">
              <button
                class="related"
                tabindex="-1"
                aria-label="Related Topics"
                @click="${()=>this.request({kind:`related`})}"
              ></button
              ><span>Related Topics</span>
            </div>`:g}`}render(){let{topic:e,box:t}=this,n=Math.max(0,t.height-52),r=this.getPlace();return h`<paint-window
        modeless
        sizable
        minimize
        maximize
        close
        ?maximized="${this.maximized}"
        caption="Paint Help"
        ?inactive="${!this.active||!!this.popup}"
        style="${T({transform:`translate(${r.x}px, ${r.y}px)`,width:`${t.width}px`,height:`${t.height}px`})}"
        @close="${()=>this.request({kind:`close`})}"
        @minimize="${()=>this.request({kind:`minimize`})}"
        @maximize="${()=>this.request({kind:`maximize`})}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
      >
        <span slot="icon">${Sp}</span>
        <div
          class="client"
          style="${T({width:`${t.width-8}px`,height:`${t.height-27}px`})}"
        >
          <div class="bar">
            <button
              tabindex="-1"
              @click="${()=>this.request({kind:`topics`})}"
            >
              ${P(`Help Topics`,`T`)}
            </button>
            <button
              tabindex="-1"
              ?disabled="${!this.canGoBack}"
              @click="${()=>this.request({kind:`back`})}"
            >
              ${P(`Back`,`B`)}
            </button>
            <button
              class="options"
              tabindex="-1"
              @click="${()=>this.openOptions()}"
            >
              ${P(`Options`,`O`)}
            </button>
          </div>
          <div class="area">
            <div
              class="text"
              tabindex="0"
              role="document"
              aria-label="${e?.title??`Paint Help`}"
              @contextmenu="${this.onContextMenu}"
            >
              <div
                class="body"
                style="${T({transform:`translateY(${-this.textTop}px)`})}"
              >
                ${e?this.renderTopic(e):g}
              </div>
            </div>
            ${this.textHeight>n?h`<paint-scroll-bar
                    orientation="vertical"
                    .position="${this.textTop}"
                    .visible="${n}"
                    .content="${this.textHeight}"
                    @scroll-position="${e=>this.scrollText(e.detail)}"
                  ></paint-scroll-bar>`:g}
          </div>
        </div>
      </paint-window>
      ${this.renderPopup()} ${this.renderPrinted()}
      <paint-context-menu
        label="Options"
        .entries="${this.getOptionsEntries()}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>`}renderPopup(){let{popup:e}=this;if(!e)return h``;let{x:t,y:n,width:r,height:i}=e.box,a=(e,t)=>({transform:`translate(${e}px, ${t}px)`,width:`${r}px`,height:`${i}px`});return h`<div
        class="popup-shadow"
        style="${T(a(t+6,n+6))}"
      ></div>
      <div class="popup" role="tooltip" style="${T(a(t,n))}">
        ${e.lines.map(e=>this.renderPopupParagraph(e))}
      </div>`}renderPopupParagraph(e){return h`<p>${e.join(`
`)}</p>`}renderPrinted(){return this.printed.length===0?h``:h`<div class="printed">
      ${this.printed.map(e=>h`<div class="body">${this.renderTopic(e)}</div>`)}
    </div>`}};N([y({attribute:!1})],J.prototype,`topic`,void 0),N([y({type:Boolean})],J.prototype,`canGoBack`,void 0),N([y({type:Boolean})],J.prototype,`active`,void 0),N([y({type:Boolean})],J.prototype,`maximized`,void 0),N([y({attribute:!1})],J.prototype,`printed`,void 0),N([y({attribute:!1})],J.prototype,`box`,void 0),N([y({attribute:!1})],J.prototype,`room`,void 0),N([b()],J.prototype,`textTop`,void 0),N([b()],J.prototype,`textHeight`,void 0),N([b()],J.prototype,`popup`,void 0),N([b()],J.prototype,`menuPosition`,void 0),N([x(`.text`)],J.prototype,`text`,void 0),N([x(`.body`)],J.prototype,`body`,void 0),N([x(`.options`)],J.prototype,`optionsButton`,void 0),J=j0=N([v(`paint-dialog-help-topic`)],J);function N0(e){return e.match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)??[]}function P0(e){let t=new Map;for(let n of e.topics){let e=[n.title,...$_(n),...e1(n)];for(let r of e.flatMap(N0)){let e=t.get(r)??new Set;e.add(n.id),t.set(r,e)}}return t}function F0(e,t){let n=t.toLocaleLowerCase();return[...e.keys()].filter(e=>e.toLocaleLowerCase().startsWith(n)).sort(r1)}function I0(e){return e.split(/\s+/).filter(e=>e!==``)}function L0(e,t){let n=I0(t);return{words:F0(e,n.at(-1)??``),continued:n.length>1}}function R0(e,t,n,r){let i=I0(n),a=i.map((e,n)=>n===i.length-1?r:F0(t,e));return e.topics.filter(e=>a.every(n=>n.some(n=>t.get(n)?.has(e.id)))).map(e=>e.id)}function z0(e){return`${e} Topics Found`}var B0={contents:{caption:`Contents`,left:11,width:54},index:{caption:`Index`,left:65,width:42},find:{caption:`Find`,left:107,width:42}},V0=`Click a book, and then click Open. Or click another tab, such as Index.`,H0=`Click a topic, and then click Display. Or click another tab, such as Index.`;function U0(e,t){let n=t-2;return Ae`<svg width="${e}" height="${t}" aria-hidden="true">
    <path class="light" d="M2 0h${e-4}v1H2zM1 1h1v1H1zM0 2h1v${n}H0z" />
    <path class="face-light" d="M2 1h${e-4}v1H2zM1 2h1v${n}H1z" />
    <path class="dark" d="M${e-2} 2h1v${n}h-1z" />
    <path class="darker" d="M${e-2} 1h1v1h-1zM${e-1} 2h1v${n}h-1z" />
  </svg>`}var W0=class extends _{constructor(...e){super(...e),this.content=q_,this.place={x:0,y:0},this.active=!1,this.found=[]}static get styles(){return[id,$1,o`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          /* Below the menus, which open over it, as the thumbnail. */
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .tabs {
          left: 0;
          top: 0;
        }

        /*
         * The tabs and the push buttons keep their size whatever the font:
         * a wider text is cut at their edges, not wrapped.
         */
        .tab {
          position: absolute;
          top: 9px;
          height: 18px;
          white-space: nowrap;
          overflow: hidden;
        }

        .tab svg {
          position: absolute;
          top: 0;
          left: 0;
        }

        .tab span {
          position: absolute;
          left: 3px;
          right: 3px;
          top: 3px;
          height: 14px;
          box-sizing: border-box;
          text-align: center;
          border: 1px solid transparent;
          z-index: 0;
        }

        .tab.chosen {
          top: 7px;
          height: 22px;
          background-color: var(--button-face);
        }

        /*
         * Measured in Windows 95 Paint: the dotted rectangle of the focused
         * tab strip lies 3 pixels inside the chosen tab, down to 3 rows
         * above the page's top line.
         */
        .tab.chosen span {
          top: 3px;
          height: 16px;
        }

        .tabs:focus {
          outline: none;
        }

        /*
         * Every other pixel of the rectangle is black, those whose row and
         * column add up to an odd number on the page's grid of the tabs.
         */
        .tabs:focus .tab.chosen span::before,
        .tabs:focus .tab.chosen span::after {
          content: '';
          position: absolute;
          inset: -1px;
          z-index: -1;
          background: conic-gradient(
            var(--button-text) 0 25%,
            transparent 0 50%,
            var(--button-text) 0 75%,
            transparent 0
          );
          background-size: 2px 2px;
        }

        .tabs:focus .tab.chosen span::after {
          inset: 0;
          background: var(--button-face);
        }

        .light {
          fill: var(--button-light);
        }

        .face-light {
          fill: var(--button-face-light);
        }

        .dark {
          fill: var(--button-dark);
        }

        .darker {
          fill: var(--button-darker);
        }

        /*
         * Measured in Windows 95 Paint: the page has a white line above and
         * left, the light edge colour inside it, grey and black below and
         * right; its top line is open below the chosen tab.
         */
        .page,
        .page-edge {
          left: 6px;
          top: 27px;
          box-sizing: border-box;
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-face-light);
        }

        /* The page's left lines over the chosen first tab's last rows. */
        .page-edge {
          width: 2px;
          height: 2px;
          box-shadow:
            inset 1px 0 var(--button-light),
            inset 2px 0 var(--button-face-light);
        }

        .line {
          left: 25px;
          top: 51px;
          white-space: nowrap;
        }

        .label {
          white-space: nowrap;
        }

        .label .number {
          display: inline-block;
          width: 12px;
        }

        paint-button {
          width: 75px;
          height: 23px;
          white-space: nowrap;
          overflow: hidden;
        }

        paint-button[aria-disabled] {
          color: var(--disabled-text);
          text-shadow: 1px 1px var(--disabled-text-backdrop);
          pointer-events: none;
        }

        span.mnemonic {
          text-decoration: underline;
        }

        /*
         * The tree view. Measured in Windows 95 Paint: from (27, 98) of the
         * frame, 378 by 275 pixels, a sunken frame of 2 pixels, white
         * inside; rows of 18 pixels, 23 pixels further in for each level;
         * the book's picture 4 pixels from the row's start at level 1, the
         * caption 22 pixels after the picture.
         */
        .tree {
          left: 24px;
          top: 76px;
          width: 378px;
          height: 275px;
        }

        .tree .row {
          position: relative;
          height: 18px;
          line-height: 18px;
          white-space: nowrap;
        }

        /*
         * The pictures begin in the row's first row, over the row's top
         * border of the list rows.
         */
        .tree .row-book,
        .tree .row-topic {
          top: -1px;
        }

        .tree .row svg {
          position: absolute;
          top: 0;
        }

        .tree .row .row-topic svg {
          margin-left: -1px;
        }

        /*
         * The caption's baseline lies in the row's 13th row (in the
         * application's font), inside the rows of the selection.
         */
        .tree .caption {
          position: absolute;
          top: -1px;
          height: 18px;
          line-height: 14px;
          padding: 1px;
          border: 1px solid transparent;
          box-sizing: border-box;
        }

        /*
         * Measured in Windows 95 Paint: the selected row's caption is white
         * on navy in the row's rows 2 to 17, with a dotted rectangle around
         * them in the row's first and last row, light yellow dots on black,
         * every second pixel, while the tree view has the focus; without
         * the focus the row looks like the others. The dots keep to the
         * columns and rows of the window, as in the combo boxes: a caption
         * one level deeper, 23 pixels further in, begins with a yellow dot
         * where one at level 1 begins with a black one. The rows are 18
         * pixels high, so scrolling by a row keeps the dots, and the window
         * carries them along when it moves.
         */
        .tree:focus .caption.selected {
          background:
            linear-gradient(var(--highlight), var(--highlight)) padding-box,
            conic-gradient(
                rgb(255 255 127) 0 25%,
                black 0 50%,
                rgb(255 255 127) 0 75%,
                black 0
              )
              0 0 / 2px 2px border-box;
          color: var(--highlight-text);
        }

        .tree:focus .caption.selected.odd {
          background-position:
            0 0,
            1px 0;
        }

        .field {
          left: 36px;
          top: 70px;
          width: 359px;
        }

        .index-list {
          left: 36px;
          top: 118px;
          width: 359px;
          height: 225px;
        }

        .index-list .row.second {
          padding-left: 15px;
        }

        .find-combo {
          left: 24px;
          top: 61px;
          width: 293px;
          height: 21px;
          display: flex;
        }

        .find-combo input {
          flex: 1;
          min-width: 0;
        }

        .find-combo .drop {
          position: absolute;
          right: 2px;
          top: 2px;
          width: 16px;
          height: 17px;
          box-sizing: border-box;
          padding: 6px 0 0 4px;
          background-color: var(--button-face);
          box-shadow:
            inset -1px -1px var(--button-darker),
            inset 1px 1px var(--button-face-light),
            inset -2px -2px var(--button-dark),
            inset 2px 2px var(--button-light);
          display: flex;
          align-items: flex-start;
        }

        .find-words {
          left: 24px;
          top: 107px;
          width: 293px;
          height: 95px;
        }

        /*
         * Measured in Windows 95 Paint: the inner ring of the Find tab's
         * lists is the face colour below and right, not the light edge
         * colour of the other frames.
         */
        .find-words,
        .find-topics {
          background:
            ${nd},
            linear-gradient(var(--button-face), var(--button-face)) right 1px
              top 0 / 1px 100%,
            linear-gradient(var(--button-face), var(--button-face)) left 0
              bottom 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 0
              top 1px / 100% 1px,
            linear-gradient(var(--button-darker), var(--button-darker)) left 1px
              top 0 / 1px 100%,
            white;
          background-repeat: no-repeat;
          background-origin: border-box;
        }

        .find-topics {
          left: 24px;
          top: 229px;
          width: 390px;
          height: 95px;
        }

        .find-button {
          left: 324px;
          width: 83px;
          height: 23px;
        }

        /*
         * Measured in Windows 95 Paint: 192 by 20 pixels, grey above and
         * left, white below and right (with the corners they share), black
         * inside that on all four sides.
         */
        .status {
          top: 336px;
          width: 192px;
          height: 20px;
          box-sizing: border-box;
          padding: 4px 4px 0;
          white-space: nowrap;
          overflow: hidden;
          box-shadow:
            inset -1px -1px var(--button-light),
            inset 1px 1px var(--button-dark),
            inset 0 0 0 2px var(--button-darker);
        }
      `]}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.findTimer)}willUpdate(e){e.has(`content`)&&(this.words=void 0,this.indexRows=void 0,this.found=this.findNow())}firstUpdated(e){super.firstUpdated(e);let t=this.getWindow();t&&(t.position={...this.place})}getPlace(){return{...this.getWindow()?.position??this.place}}getWindow(){return this.shadowRoot?.querySelector(`paint-window`)}updated(e){super.updated(e),this.markDefaultButton()}markDefaultButton(){let e=this.shadowRoot;e&&(ct(e),e.querySelectorAll(`paint-button[aria-disabled][default]`).forEach(e=>e.removeAttribute(`default`)))}async focusTab(){await this.updateComplete,await this.getWindow()?.updateComplete,(this.shadowRoot?.querySelector(`.tree, input`))?.focus({preventScroll:!0})}request(e){this.dispatchEvent(new CustomEvent(`help-topics`,{detail:e}))}getIndexRows(){return this.indexRows??=E1(this.content),this.indexRows}getWords(){return this.words??=P0(this.content),this.words}getContentsRows(){return c1(this.content,this.session.contents.expanded)}getSelectedContentsRow(){let{selected:e}=this.session.contents;return this.getContentsRows().find(t=>t.id===e)}hasSelection(){switch(this.session.tab){case`contents`:return!!this.getSelectedContentsRow();case`index`:return this.session.index.selected>=0;case`find`:return this.found.length>0}}chooseTab(e,t=!0){e!==this.session.tab&&(this.session.tab=e,e===`find`&&(this.session.findShown=!0),U1(e),this.requestUpdate(),t&&this.focusTab())}onTabKey(e){let t={ArrowLeft:!0,ArrowRight:!1}[e.key];if(t===void 0)return;e.preventDefault();let n=F1(this.session.tab,t);n&&this.chooseTab(n,!1)}runContents(e){let t=y1(this.content,this.session.contents,e);this.session.contents=t.state,this.requestUpdate(),t.display&&this.request({kind:`display`,topic:t.display})}onTreeKey(e){let t={NumpadAdd:`plus`,NumpadSubtract:`minus`,NumpadMultiply:`star`,NumpadEnter:`Enter`}[e.code]??[`ArrowUp`,`ArrowDown`,`Home`,`End`,`PageUp`,`PageDown`,`ArrowRight`,`ArrowLeft`,`Enter`].find(t=>t===e.key);t||e.key.length!==1||!/\p{L}|\p{N}/u.test(e.key)||e.altKey||e.ctrlKey||e.metaKey||(t={letter:e.key}),t&&(e.preventDefault(),e.stopPropagation(),this.runContents(t))}renderContents(){let{contents:e}=this.session,t=this.getContentsRows(),n=t.slice(e.top,e.top+15),r=n.findIndex(t=>t.id===e.selected);return h`<div class="line">
        ${e.topicLine?H0:V0}
      </div>
      <div
        class="tree list-frame"
        role="tree"
        aria-label="Contents"
        tabindex="0"
        data-stop
        data-part="tree"
        aria-activedescendant="${F(r<0?void 0:`tree-${e.top+r}`)}"
        @keydown="${this.onTreeKey}"
      >
        <div class="list-inside">
          ${n.map((t,n)=>this.renderContentsRow(t,e.top+n))}
        </div>
        ${this.renderScrollBar(e.top,15,t.length,t=>{this.session.contents={...e,top:t},this.requestUpdate()})}
      </div>`}renderContentsRow(e,t){let n=4+23*(e.level-1),r=e.id===this.session.contents.selected,i=e.open?bp:yp;return e.topic&&(i=xp),h`<div
      class="row"
      id="tree-${t}"
      role="treeitem"
      aria-level="${e.level}"
      aria-selected="${r}"
      aria-expanded="${F(e.topic?void 0:String(e.open))}"
      @pointerdown="${()=>this.runContents({click:e.id})}"
      @dblclick="${()=>this.runContents({doubleClick:e.id})}"
    >
      <span
        class="${e.topic?`row-topic`:`row-book`}"
        style="${T({position:`absolute`,left:`${n}px`})}"
        >${i}</span
      >
      <span
        class="caption ${r?`selected`:``} ${n%2?`odd`:``}"
        style="${T({left:`${n+19}px`})}"
        >${e.caption}</span
      >
    </div>`}setIndexText(e){this.session.index=A1(this.getIndexRows(),e),this.requestUpdate()}onIndexKey(e){let t=j1(this.getIndexRows(),this.session.index,e.key);t&&(e.preventDefault(),this.session.index=t,this.requestUpdate())}selectIndexRow(e){this.session.index=M1(this.getIndexRows(),this.session.index,e),this.requestUpdate()}displayIndex(){let e=N1(this.getIndexRows(),this.session.index);switch(e.kind){case`topic`:this.request({kind:`display`,topic:e.topic});break;case`choose`:this.chooser=e.topics;break;case`not-found`:this.request({kind:`not-found`})}}renderIndex(){let e=this.getIndexRows(),{index:t}=this.session;return h`<div
        class="label"
        style="${T({left:`24px`,top:`50px`})}"
      >
        <span class="number">1</span>${P(`Type the first few letters of the word you're looking for.`,`T`)}
      </div>
      ${td({name:`index-text`,value:t.text,className:`field`,label:`Index`,height:20,onInput:e=>this.setIndexText(e)})}
      <div class="label" style="${T({left:`24px`,top:`99px`})}">
        <span class="number">2</span>${P(`Click the index entry you want, and then click Display.`)}
      </div>
      ${this.renderList({className:`index-list`,label:`Index entries`,rows:e.map(e=>({text:e.subentry??e.entry,second:!!e.subentry})),top:t.top,visible:17,selected:e=>e===t.selected,onPress:e=>this.selectIndexRow(e),onActivate:()=>this.displayIndex(),onScroll:e=>{this.session.index={...t,top:e},this.requestUpdate()}})}`}findNow(){let{findText:e,findWords:t}=this.session,n=this.getWords(),r=t??L0(n,e).words;return R0(this.content,n,e,r)}findLater(){clearTimeout(this.findTimer),this.findTimer=setTimeout(()=>{this.found=this.findNow(),this.session.findTopic=0},450)}setFindText(e){this.session.findText=e,this.session.findWords=void 0,this.requestUpdate(),this.findLater()}pressWord(e,t){let n=L0(this.getWords(),this.session.findText).words,r=new Set(this.session.findWords??n);t?r.has(e)?r.delete(e):r.add(e):(r.clear(),r.add(e)),this.session.findWords=n.filter(e=>r.has(e)),this.found=this.findNow(),this.session.findTopic=0}renderFind(){let{findText:e,findWords:t,findTopic:n}=this.session,r=L0(this.getWords(),e),i=new Set(t??r.words),a=n1(this.content,this.found),o=(e,t,n,r)=>h`<paint-button
        class="find-button"
        style="${T({top:`${e}px`})}"
        tabindex="${F(r?`0`:void 0)}"
        aria-disabled="${F(r?void 0:`true`)}"
        data-stop
        @click="${()=>r?.()}"
        >${P(t,n)}</paint-button
      >`;return h`<div
        class="label"
        style="${T({left:`24px`,top:`44px`})}"
      >
        <span class="number">1</span>${P(`Type the word(s) you want to find`,`T`)}
      </div>
      <div class="find-combo">
        ${td({name:`find-text`,value:e,label:`Words to find`,height:21,onInput:e=>this.setFindText(e)})}
        <span class="drop" aria-hidden="true">
          <svg width="7" height="4">
            <path
              class="darker"
              d="M0 0h7v1H0zM1 1h5v1H1zM2 2h3v1H2zM3 3h1v1H3z"
            />
          </svg>
        </span>
      </div>
      <div class="label" style="${T({left:`24px`,top:`90px`})}">
        <span class="number">2</span>${P(`Select some matching words to narrow your search`,`S`)}
      </div>
      ${this.renderList({className:`find-words`,label:`Matching words`,rows:r.words.map(e=>({text:r.continued?`... ${e}`:e})),top:0,visible:7,multiple:!0,selected:e=>i.has(r.words[e]),onPress:(e,t)=>this.pressWord(r.words[e],t.ctrlKey||t.metaKey)})}
      <div class="label" style="${T({left:`24px`,top:`212px`})}">
        <span class="number">3</span>${P(`Click a topic, then click Display`,`C`)}
      </div>
      ${this.renderList({className:`find-topics`,label:`Topics`,rows:a.map(e=>({text:e.title})),top:0,visible:7,selected:e=>e===n,onPress:e=>{this.session.findTopic=e,this.requestUpdate()},onActivate:()=>this.displayFound()})}
      <div class="status" style="${T({left:`24px`})}">
        ${z0(a.length)}
      </div>
      <div class="status" style="${T({left:`222px`})}">
        All words, Begin, Auto, Pause
      </div>
      ${o(61,`Clear`,`a`,()=>this.setFindText(``))}
      ${o(91,`Options...`,`O`)} ${o(120,`Find Similar...`,`m`)}
      ${o(149,`Find Now`,`F`)} ${o(178,`Rebuild...`,`R`)}`}displayFound(){let e=n1(this.content,this.found)[this.session.findTopic];e&&this.request({kind:`display`,topic:e.id})}renderList(e){let t=e.rows.slice(e.top,e.top+e.visible),n=t.findIndex((t,n)=>e.selected(e.top+n));return h`<div
      class="${e.className} list-frame"
      role="listbox"
      aria-label="${e.label}"
      aria-activedescendant="${F(n<0?void 0:`${e.className}-${e.top+n}`)}"
      aria-multiselectable="${F(e.multiple?`true`:void 0)}"
      tabindex="0"
      data-stop
      data-part="${e.className}"
    >
      <div class="list-inside">
        ${t.map((t,n)=>{let r=e.top+n,i=e.selected(r);return h`<div
            class="row ${t.second?`second`:``} ${i?`selected`:``}"
            id="${e.className}-${r}"
            role="option"
            aria-selected="${i}"
            @pointerdown="${t=>e.onPress(r,t)}"
            @dblclick="${()=>e.onActivate?.()}"
          >
            ${t.text}
          </div>`})}
      </div>
      ${this.renderScrollBar(e.top,e.visible,e.rows.length,e.onScroll)}
    </div>`}renderScrollBar(e,t,n,r){return n<=t?h``:h`<paint-scroll-bar
      orientation="vertical"
      .position="${e}"
      .visible="${t}"
      .content="${n}"
      .arrowStep="${1}"
      @scroll-position="${e=>r?.(Math.round(e.detail))}"
    ></paint-scroll-bar>`}pressFirst(){switch(this.session.tab){case`contents`:{let e=this.getSelectedContentsRow();e&&this.runContents(e.topic?`Enter`:{doubleClick:e.id});break}case`index`:this.displayIndex();break;case`find`:this.displayFound()}}print(){let e=this.getSelectedContentsRow();if(!e)return;let t=e.topic?[e.topic]:u1(this.content,e.id);this.request({kind:`print`,topics:t})}renderButton(e,t,n,r,i=!1){return h`<paint-button
      ?default-button="${i}"
      style="${T({left:`${t}px`,top:`${n}px`})}"
      tabindex="${F(e.disabled?void 0:`0`)}"
      aria-disabled="${F(e.disabled?`true`:void 0)}"
      data-stop
      @click="${r}"
      >${e.mnemonic?P(e.caption,e.mnemonic):e.caption}</paint-button
    >`}onKeyDown(e){if(!this.chooser){if(e.key===`Escape`)e.preventDefault(),this.request({kind:`close`});else if(e.key===`Tab`){if(e.preventDefault(),e.ctrlKey){let t=F1(this.session.tab,e.shiftKey);t&&this.chooseTab(t);return}this.focusNext(e.shiftKey?-1:1)}else e.key===`Enter`?e.composedPath()[0].localName!==`paint-button`&&(e.preventDefault(),this.pressFirst()):e.altKey?this.onMnemonic(e):this.session.tab===`index`&&this.onIndexKey(e)}}onMnemonic(e){let t=pt(e),{tab:n}=this.session,[r,i]=B1(n,this.session.contents.button,this.hasSelection()),a=e=>()=>this.shadowRoot?.querySelector(e)?.focus(),o={[r.mnemonic?.toLowerCase()??``]:r.disabled?void 0:()=>{n===`contents`&&r.caption!==`Display`?this.runContents(r.caption===`Open`?`open`:`close`):this.pressFirst()},p:i.disabled?void 0:()=>this.print(),...n===`index`?{t:a(`input`)}:{},...n===`find`?{t:a(`input`),s:a(`.find-words`),c:a(`.find-topics`),a:()=>this.setFindText(``)}:{}},s=t===void 0?void 0:o[t];s&&(e.preventDefault(),s())}onFocusIn(e){let t=e.composedPath()[0];t instanceof HTMLElement&&(this.lastFocus=t),this.markDefaultButton()}onWindowMouseDown(e){let t=e.currentTarget;Q1(e.composedPath(),t)||(e.preventDefault(),this.restoreFocus())}restoreFocus(){let e=this.lastFocus;e&&this.shadowRoot?.contains(e)&&!e.hasAttribute(`aria-disabled`)?e.focus({preventScroll:!0}):this.focusTab()}focusNext(e){let t=this.shadowRoot;$e([...t?.querySelectorAll(`[data-stop], input`)??[]].filter(e=>!e.hasAttribute(`aria-disabled`)),t?.activeElement,e)?.focus()}render(){let{width:e,height:t}=z1(this.session.findShown),{tab:n}=this.session,[r,i]=B1(n,this.session.contents.button,this.hasSelection()),a=B0[n],o=this.getPlace();return h`<paint-window
        modeless
        help
        close
        caption="Help Topics: Paint Help"
        ?inactive="${!this.active||!!this.chooser}"
        style="${T({transform:`translate(${o.x}px, ${o.y}px)`,width:`${e}px`,height:`${t}px`})}"
        @close="${()=>this.request({kind:`close`})}"
        @keydown="${this.onKeyDown}"
        @mousedown="${this.onWindowMouseDown}"
        @focusin="${this.onFocusIn}"
        @focusout="${this.markDefaultButton}"
      >
        <div
          class="content"
          style="${T({width:`${e-6}px`,height:`${t-25}px`})}"
        >
          <div
            class="page"
            style="${T({width:`${e-18}px`,height:`${t-87}px`})}"
          ></div>
          <div
            class="tabs"
            role="tablist"
            tabindex="0"
            data-stop
            data-part="tabs"
            @keydown="${this.onTabKey}"
          >
            ${P1.filter(e=>e!==n).map(e=>this.renderTab(e,!1))}
            ${this.renderTab(n,!0)}
          </div>
          <div
            class="page-edge"
            ?hidden="${a.left!==B0.contents.left}"
          ></div>
          ${n===`contents`?this.renderContents():g}
          ${n===`index`?this.renderIndex():g}
          ${n===`find`?this.renderFind():g}
          ${this.renderButton(r,e-249,t-54,()=>this.pressFirst(),!0)}
          ${this.renderButton(i,e-168,t-54,()=>this.print())}
          ${this.renderButton({caption:`Cancel`,disabled:!1},e-87,t-54,()=>this.request({kind:`close`}))}
        </div>
      </paint-window>
      ${this.chooser?h`<paint-dialog-help-chooser
              .topics="${n1(this.content,this.chooser)}"
              .place="${{x:o.x+W1.x,y:o.y+W1.y}}"
              @help-choose="${e=>{this.chooser=void 0,e.detail?this.request({kind:`display`,topic:e.detail}):this.focusTab()}}"
            ></paint-dialog-help-chooser>`:g}`}renderTab(e,t){let{caption:n,left:r,width:i}=B0[e],a=t?i+4:i;return h`<div
      class="tab ${t?`chosen`:``}"
      role="tab"
      aria-selected="${t}"
      style="${T({left:`${(t?r-2:r)-3}px`,width:`${a}px`})}"
      @pointerdown="${t=>{t.button===0&&this.chooseTab(e,!1)}}"
    >
      ${U0(a,t?21:18)}
      <span>${n}</span>
    </div>`}};N([y({attribute:!1})],W0.prototype,`session`,void 0),N([y({attribute:!1})],W0.prototype,`content`,void 0),N([y({attribute:!1})],W0.prototype,`place`,void 0),N([y({type:Boolean})],W0.prototype,`active`,void 0),N([b()],W0.prototype,`chooser`,void 0),N([b()],W0.prototype,`found`,void 0),W0=N([v(`paint-dialog-help-topics`)],W0);var G0=`printing-help`,Y=class extends _{static get styles(){return o`
      [hidden] {
        display: none;
      }

      .print-only {
        display: none;
      }

      @media print {
        paint-dialog-help-topics,
        paint-dialog-help-chooser {
          display: none;
        }

        paint-dialog-help-topic,
        paint-dialog-help-topic[hidden],
        .print-only {
          display: block;
        }
      }
    `}constructor(){super(),this.content=q_,this.topicsOpen=!1,this.topicsBehind=!1,this.topicBehind=!1,this.textHeight=0,this.sayingNotFound=!1,this.afterPrint=()=>this.endPrinting(),this.addEventListener(`keydown`,e=>{e.key===`F1`&&e.preventDefault(),e.stopPropagation()})}connectedCallback(){super.connectedCallback(),this.stopListening=X_(this,(e,t)=>this.onPressElsewhere(e,t)),globalThis.addEventListener(`afterprint`,this.afterPrint)}disconnectedCallback(){super.disconnectedCallback(),this.stopListening?.(),globalThis.removeEventListener(`afterprint`,this.afterPrint),Vi(`help`,!1)}setActive(e){this.active=e,Vi(`help`,!!e)}getSession(){return this.session??=Z1(this.content),this.session}endIfClosed(){!this.topicsOpen&&this.topic===void 0&&(this.session=void 0,this.topicsPlace=void 0,this.topicPlace=void 0,this.maximized=void 0,this.related=void 0,this.setActive(void 0))}isOpen(){return this.topicsOpen||this.topic!==void 0}showTopics(){this.getSession(),this.topic!==void 0&&(this.topicPlace=this.topicWindow?.getPlace(),this.topic=void 0,this.maximized=void 0),this.openTopics()}openTopics(){this.topicsOpen=!0,this.topicsBehind=!1,this.related=void 0,this.setActive(`topics`),this.updateComplete.then(()=>this.topicsWindow?.focusTab())}closeTopics(){this.topicsPlace=this.topicsWindow?.getPlace(),this.topicsOpen=!1,this.topic!==void 0&&!this.topicBehind&&(this.setActive(`topic`),this.topicWindow?.takeFocus()),this.endIfClosed()}display(e,t=!0){let n=this.getSession();t&&(n.history=Y1(n.history,e)),this.topicsOpen&&=(this.topicsPlace=this.topicsWindow?.getPlace(),!1),this.topic=e,this.topicBehind=!1,this.related=void 0,this.setActive(`topic`),this.updateComplete.then(()=>this.topicWindow?.takeFocus())}closeTopic(){this.topic=void 0,this.topicPlace=void 0,this.maximized=void 0,this.related=void 0,this.topicsOpen&&!this.topicsBehind&&this.setActive(`topics`),this.endIfClosed()}onTopicsRequest(e){switch(e.kind){case`close`:this.closeTopics();break;case`display`:this.display(e.topic);break;case`print`:this.print(e.topics);break;case`not-found`:this.sayNotFound()}}async sayNotFound(){this.sayingNotFound=!0,await Gi(this,`paint-dialog-message-box`,{title:`Windows Help`,prompt:`The word you have typed is not in the Index. Type another word or select one from the list.`,icon:`information`,layout:`ok`,width:500}),this.sayingNotFound=!1,this.topicsWindow?.focusTab()}onTopicRequest(e){let t=this.getSession();switch(e.kind){case`close`:this.closeTopic();break;case`back`:{let e=X1(t.history),n=e?.at(-1);e&&n!==void 0&&(t.history=e,this.display(n,!1));break}case`topics`:this.openTopics();break;case`related`:this.related=[...t1(this.content,this.topic??``)?.related??[]];break;case`copy`:this.copy();break;case`print`:this.print(this.topic===void 0?[]:[this.topic]);break;case`minimize`:this.topicBehind=!0,this.setActive(void 0);break;case`maximize`:this.toggleMaximized();break;case`text-height`:this.textHeight=e.height}}toggleMaximized(){this.maximized?(this.topicPlace=this.maximized,this.maximized=void 0):this.maximized=this.topicWindow?.getPlace()??this.getTopicPlace()}async copy(){let e=t1(this.content,this.topic??``);if(e)try{await navigator.clipboard?.writeText($_(e).join(`
`))}catch{}}print(e){let t=S(this);t&&e.length!==0&&(this.printing=e,this.updateComplete.then(()=>{t.toggleAttribute(G0,!0),globalThis.print()}))}endPrinting(){S(this)?.toggleAttribute(G0,!1),this.printing=void 0}onPressElsewhere(e,t){let n=e.composedPath();if(!n.includes(this)){if(this.isOpen()&&this.active){this.setActive(void 0);let e=this.shadowRoot&&C(this.shadowRoot);e instanceof HTMLElement&&e.blur()}t&&!n.some(K0)&&this.topicsOpen&&(this.topicsBehind=!0)}}onWindowPress(e){this.setActive(e)}getRoom(){return or(this)}getTopicsPlace(){if(this.topicsPlace)return this.topicsPlace;let e=this.getRoom(),t=L1(R1);return J1({x:e.x+t.x,y:e.y+t.y,width:434,height:428},e)}getTopicPlace(){if(this.topicPlace)return this.topicPlace;let e=this.getRoom(),t=L1(K1.place);return J1({x:e.x+t.x,y:e.y+t.y,width:K1.width,height:0},e)}getTopicBox(){let e=this.getRoom();if(this.maximized)return e;let t=this.getTopicPlace();return{...t,width:K1.width,height:q1(this.textHeight,e.y+e.height-t.y)}}render(){let{session:e}=this;if(!e)return h``;let t=this.topic===void 0?void 0:t1(this.content,this.topic),n=this.getTopicBox();return h`${this.topic===void 0?g:h`<paint-dialog-help-topic
            ?hidden="${this.topicBehind}"
            .topic="${t}"
            ?canGoBack="${e.history.length>1}"
            ?active="${this.active===`topic`}"
            ?maximized="${!!this.maximized}"
            .box="${n}"
            .printed="${this.getPrinted()}"
            .room="${this.getRoom()}"
            @pointerdown="${()=>this.onWindowPress(`topic`)}"
            @help-topic="${e=>this.onTopicRequest(e.detail)}"
          ></paint-dialog-help-topic>`}
    ${this.topicsOpen?h`<paint-dialog-help-topics
            ?hidden="${this.topicsBehind}"
            .session="${e}"
            .content="${this.content}"
            .place="${this.getTopicsPlace()}"
            ?active="${this.active===`topics`&&!this.sayingNotFound}"
            @pointerdown="${()=>this.onWindowPress(`topics`)}"
            @help-topics="${e=>this.onTopicsRequest(e.detail)}"
          ></paint-dialog-help-topics>`:g}
    ${this.related?this.renderRelated(n):g} ${this.renderPrinted()}`}renderRelated(e){let t=this.getRoom(),n=J1({x:e.x+e.width,y:e.y+129,...G1},t);return h`<paint-dialog-help-chooser
      .topics="${(this.related??[]).map(e=>t1(this.content,e)).filter(e=>!!e)}"
      .place="${n}"
      @help-choose="${e=>{this.related=void 0,e.detail?this.display(e.detail):this.topicWindow?.takeFocus()}}"
    ></paint-dialog-help-chooser>`}renderPrinted(){return!this.printing||this.topic!==void 0?h``:h`<paint-dialog-help-topic
      class="print-only"
      .printed="${this.getPrinted()}"
    ></paint-dialog-help-topic>`}getPrinted(){return(this.printing??[]).flatMap(e=>{let t=t1(this.content,e);return t?[t]:[]})}};N([y({attribute:!1})],Y.prototype,`content`,void 0),N([b()],Y.prototype,`session`,void 0),N([b()],Y.prototype,`topicsOpen`,void 0),N([b()],Y.prototype,`topicsBehind`,void 0),N([b()],Y.prototype,`topic`,void 0),N([b()],Y.prototype,`topicBehind`,void 0),N([b()],Y.prototype,`textHeight`,void 0),N([b()],Y.prototype,`maximized`,void 0),N([b()],Y.prototype,`active`,void 0),N([b()],Y.prototype,`related`,void 0),N([b()],Y.prototype,`printing`,void 0),N([b()],Y.prototype,`sayingNotFound`,void 0),N([x(`paint-dialog-help-topics`)],Y.prototype,`topicsWindow`,void 0),N([x(`paint-dialog-help-topic`)],Y.prototype,`topicWindow`,void 0),Y=N([v(`paint-help`)],Y);function K0(e){return e instanceof Element&&(e.localName===`paint-menu`||e.localName===`paint-context-menu`)}var q0=`For Help, click Help Topics on the Help Menu.`,J0=class extends _{static get styles(){return o`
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
        /*
         * The windows of the application are placed on it, and its dialogs
         * cover it and nothing of the page around it: the application stands
         * for the screen of Windows 95. A page may place them on a box of its
         * own around the application instead, with "position: static" on it,
         * as the application's own page does on its body: the browser's view
         * then stands for the screen, see getAppRoom(). Placed on the
         * application, the windows are clipped by every box around it whose
         * overflow is not "visible" (one that scrolls, or one with "overflow:
         * hidden" or "clip"), and by the application itself with such an
         * overflow, also a dialog wider than the application, which such a
         * box without a position of its own did not clip before. Dragging
         * the dialog back inside brings the part that was cut off into reach.
         */
        position: relative;
        /*
         * Measured in Windows 95 Paint: the window can be made no smaller
         * than 275 by 400 pixels, with its frame of 4 pixels on each side
         * and its title bar in the 18 rows above the menu bar. What lies
         * inside, 267 by 374 pixels, holds every tool, the options, all
         * colours and the menu bar's titles; the bars are never cut.
         */
        min-width: 267px;
        min-height: 374px;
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

      /*
       * Printed, the application shows nothing but the picture, in its own
       * box, without a background: no bar, window or menu, also none that
       * a rule of its own shows on the screen. A page that embeds it prints
       * its own content around it as it is.
       */
      @media print {
        :host {
          background: none;
        }

        :host > :not(div.layout),
        div.layout > :not(div.work-area),
        div.work-area > :not(paint-canvas) {
          display: none !important;
        }

        /*
         * A topic of the help prints instead of the picture, whatever else
         * the rules above hide or show, in the application's place on the
         * page, which prints as it is. The application grows with the
         * printed text, so that it prints complete, over what follows it
         * where the page keeps it to a box; whether it runs over pages
         * depends on the page around it.
         */
        :host([printing-help]) {
          display: block !important;
          height: auto !important;
          overflow: visible !important;
          z-index: 1 !important;
          background: none !important;
        }

        :host([printing-help]) > div.layout,
        :host([printing-help]) paint-canvas {
          display: none !important;
        }

        :host([printing-help]) > paint-help.help {
          display: block !important;
        }
      }

      /*
       * The bars and the picture's area are laid out in a grid of their
       * own, whose rows do not depend on the display that a page gives the
       * application: with a block's display or without a height the area
       * would otherwise get no height at all. The grid is at least the
       * application's least size, also where a page lets the application
       * be smaller, which it then overflows.
       */
      div.layout {
        box-sizing: border-box;
        height: 100%;
        min-width: 267px;
        min-height: 374px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto minmax(0, 1fr) auto auto;
      }

      div.layout > paint-menu-bar {
        grid-row: 1;
      }

      div.layout > paint-tool-bar {
        grid-row: 2;
      }

      div.work-area ~ paint-tool-bar {
        grid-row: 4;
      }

      div.layout > paint-status-bar {
        grid-row: 5;
      }

      div.work-area {
        grid-row: 3;
        overflow: hidden;
        display: flex;
      }

      div.work-area > paint-canvas {
        flex: 1;
      }

      div.work-area > paint-tool-bar {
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
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=q0,this.isMenuBarActive=!1,this.drawingContext=cu(),this.beforeUnloadListener=e=>this.onBeforeUnload(e),this.keyDownListener=e=>this.onKeyDown(e),this.resizeListener=()=>this.requestUpdate(),this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=q0,this.drawingContext.history=new cg(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{this.helpText=e.detail??q0})),this.addEventListener(`menu-bar-active`,(e=>{this.isMenuBarActive=e.detail})),this.addEventListener(`coordinate`,(e=>{this.isMenuBarActive||(this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``)})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;fh(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`open-context-menu`,(e=>{this.shadowRoot?.querySelector(`paint-menu-bar`)?.close(),this.selectionMenuPosition=e.detail})),this.addEventListener(`close-context-menu`,()=>{this.selectionMenuPosition=void 0}),this.addEventListener(`canvas-ready`,()=>ag(this.drawingContext)),fg(this),this.registerHotkeys(G_)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&G(dg(e.shortcut),()=>!w(this)||(!E(this)&&!jl(this.drawingContext)&&!R(this.drawingContext)?.keepsShortcuts()&&this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return this.dispatchTitleChangeEvent(),h`
      <div class="layout">
        <paint-menu-bar
          .entries="${G_}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu-bar>
        ${this.renderDockedColorBox(`top`)}
        <div class="work-area">
          ${this.renderDockedToolBox(`left`)}
          <paint-canvas
            .drawingContext="${this.drawingContext}"
            .menuBarActive="${this.isMenuBarActive}"
          ></paint-canvas>
          ${this.renderDockedToolBox(`right`)}
        </div>
        ${this.renderDockedColorBox(`bottom`)}
        ${this.drawingContext.view.statusBar?h` <paint-status-bar
              helpText="${this.helpText}"
              coordinateText="${this.coordinateText}"
              areaText="${this.areaText}"
            ></paint-status-bar>`:``}
      </div>
      ${this.drawingContext.view.textToolbar?h` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
      ${this.renderFloatingBar(`toolBox`)}
      ${this.renderFloatingBar(`colorBox`)}
      ${ia(this.drawingContext)?h` <paint-dialog-thumbnail
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-thumbnail>`:``}
      <paint-help class="help"></paint-help>
      <paint-context-menu
        label="Selection"
        .entries="${K_}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `}isDockedAt(e,t){let{view:n}=this.drawingContext,r=n[Wr(e)];return n[e]&&r.docked&&r.side===t}renderDockedToolBox(e){return this.isDockedAt(`toolBox`,e)?h` <paint-tool-bar
          class="${e}"
          @pointerdown="${e=>Bf(this,`toolBox`,e)}"
        >
          <paint-ruler></paint-ruler>
          <paint-tool-box
            .drawingContext="${this.drawingContext}"
            style="${T({"margin-top":`${Ff(this,`toolBox`)-2}px`})}"
          ></paint-tool-box>
          <paint-ruler></paint-ruler>
        </paint-tool-bar>`:``}renderDockedColorBox(e){return this.isDockedAt(`colorBox`,e)?this.renderColorRow(e):``}renderColorRow(e){let t=h`<paint-color-box
      .drawingContext="${this.drawingContext}"
      style="${T({"margin-left":`${Ff(this,`colorBox`)}px`})}"
    ></paint-color-box>`,n=h`<paint-ruler></paint-ruler>`;return h` <paint-tool-bar
      class="color-box ${e}"
      @pointerdown="${e=>Bf(this,`colorBox`,e)}"
    >
      ${e===`top`?[n,t]:[t,n]}
    </paint-tool-bar>`}renderFloatingBar(e){let{view:t}=this.drawingContext;return t[e]&&!t[Wr(e)].docked?h`<paint-dialog-floating-bar
          .bar="${e}"
          .drawingContext="${this.drawingContext}"
        ></paint-dialog-floating-bar>`:``}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){Uh(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){if(!w(this)||E(this))return;if(ug(e)){e.preventDefault(),jl(this.drawingContext)||this.shadowRoot?.querySelector(`paint-help`)?.showTopics();return}let t=hg(e);if(t!==0&&_g(this.drawingContext,t)){e.preventDefault(),k(this);return}let n=ch(e);n!==0&&lh(this.drawingContext,n)&&(e.preventDefault(),this.drawingContext.shiftKey=e.shiftKey,k(this))}connectedCallback(){super.connectedCallback(),window.addEventListener(`beforeunload`,this.beforeUnloadListener),window.addEventListener(`keydown`,this.keyDownListener),window.addEventListener(`resize`,this.resizeListener),An(this)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`beforeunload`,this.beforeUnloadListener),window.removeEventListener(`keydown`,this.keyDownListener),window.removeEventListener(`resize`,this.resizeListener),jn(this)}};N([b()],J0.prototype,`areaText`,void 0),N([b()],J0.prototype,`coordinateText`,void 0),N([b()],J0.prototype,`helpText`,void 0),N([b()],J0.prototype,`isMenuBarActive`,void 0),N([b()],J0.prototype,`drawingContext`,void 0),N([b()],J0.prototype,`selectionMenuPosition`,void 0),J0=N([v(`paint-app`)],J0);var Y0=class extends _{constructor(...e){super(...e),this.thin=!1}static get styles(){return o`
      :host {
        --width: 3px;
        position: absolute;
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
    `}updated(e){super.updated(e);let{box:t,style:n}=this;n.setProperty(`display`,t?``:`none`),n.setProperty(`left`,`${t?.x??0}px`),n.setProperty(`top`,`${t?.y??0}px`),n.setProperty(`width`,`${t?.width??0}px`),n.setProperty(`height`,`${t?.height??0}px`)}render(){return h`<div class="top"></div>
      <div class="right"></div>
      <div class="bottom"></div>
      <div class="left"></div>`}};N([y({type:Object})],Y0.prototype,`box`,void 0),N([y({type:Boolean,reflect:!0})],Y0.prototype,`thin`,void 0),Y0=N([v(`paint-bar-outline`)],Y0);function X0(e,t,n){e?.onDragCancel?.(t,n)||(e?.onCancel?.(t),A(t.previewContext),t.history?.revert())}var Z0=3;function Q0({pointerType:e,button:t}){return e===`mouse`&&t!==0&&t!==2}function $0({pointerType:e,button:t}){return t!==-1&&Q0({pointerType:e,button:t})}function ev({pointerType:e,buttons:t}){return(e===`mouse`?t&Z0:t)!==0}function tv({pointerType:e,buttons:t},n){return e===`mouse`&&!(t&(n?2:1))}function nv({pointerType:e,button:t,buttons:n}){if(e!==`mouse`||t!==0&&t!==2)return!1;let r=t===0?1:2;return(n&Z0)===r&&!!(n&-4)}function rv(e,{isDragging:t,isOnPicture:n}){if(!t&&nv(e))return n?`picture`:`margin`}function iv({pointerType:e,button:t,buttons:n}){return e===`mouse`&&t===2&&!(n&2)&&n!==0}var av={right:j.leftRight,bottom:j.upDown,corner:j.fallingDiagonal};function ov(e){return e===`right`||e===`bottom`||e===`corner`?e:void 0}function sv(e){return Math.floor((e-1)/2)}function cv(e,t){return Math.floor(t.x)!==Math.floor(e.x)||Math.floor(t.y)!==Math.floor(e.y)}function lv(e,t,n){return{x:e.x+n.x-t.x,y:e.y+n.y-t.y}}function uv(e,t,n,r){let i=Math.floor(n.x/r),a=Math.floor(n.y/r);return dv(e,{width:e===`bottom`?t.width:i,height:e===`right`?t.height:a})}function dv(e,t){let n=fv(t.width,1,Ji),r=fv(t.height,1,Ji);if(n*r<=67108864)return{width:n,height:r};if(e===`corner`){let e=Math.sqrt(Yi/(n*r));n=Math.max(1,Math.floor(n*e))}return e===`bottom`||e===`corner`?r=Math.min(r,Math.floor(Yi/n)):n=Math.floor(Yi/r),{width:n,height:r}}function fv(e,t,n){return Math.max(t,Math.min(n,e))}function pv({heldHandle:e,cancelled:t,menuBarActive:n,spotPointer:r,toolPointer:i}){return e||(t||n?`default`:r??i??`default`)}var mv=1.4,hv=.7,gv={touches:[],spent:!1};function _v(e,t,n,r,i){let a=r?gv:e;if(a.touches.some(e=>e.id===t))return{state:a,handled:a.spent};let o=[...a.touches,{id:t,point:n}];if(a.spent||o.length!==2)return{state:{...a,touches:o},handled:a.spent};let[s]=o,c=Ev(s.point,n),l={startZoom:i,startDistance:c,zoom:i,changeDistance:c,asked:i},u=Dv(s.point,n);return{state:{touches:o,pan:{ids:[s.id,t],anchor:u,pinch:l,moved:[]},spent:!0},handled:!0,cancel:!0}}function vv(e,t,n){if(!e.touches.some(e=>e.id===t))return{state:e,handled:!1};let r=e.touches.map(e=>e.id===t?{id:t,point:n}:e),i=e.pan?.ids.includes(t)?{...e.pan,moved:[...e.pan.moved.filter(e=>e!==t),t]}:e.pan;return{state:{...e,touches:r,pan:i},handled:e.spent}}function yv(e){let{pan:t}=e,n=Tv(e);if(!t||!n)return{state:e};let r=Dv(...n),i={x:Math.trunc(t.anchor.x-r.x),y:Math.trunc(t.anchor.y-r.y)},a={x:t.anchor.x-i.x,y:t.anchor.y-i.y},o={...t,anchor:a,moved:[]},s=Ev(...n),c=xv(t.pinch,s);if(c===t.pinch.zoom||c!==t.pinch.asked){let n={...t.pinch,asked:c},r={...e,pan:{...o,pinch:n}};return c!==t.pinch.zoom&&t.moved.length===2?{state:r,scrollBy:i,again:!0}:{state:r,scrollBy:i}}let l={...t.pinch,zoom:c,changeDistance:s};return{state:{...e,pan:{...o,pinch:l}},scrollBy:i,zoom:{zoom:c,midpoint:r}}}function bv(e,t){if(!e.pan?.moved.length)return{state:e};let n=yv(e);return n.zoom&&!t?{state:n.state,scrollBy:n.scrollBy,zoom:n.zoom}:{state:n.state,scrollBy:n.scrollBy}}function xv({startZoom:e,startDistance:t,zoom:n,changeDistance:r},i){let a=i/r;return a<mv&&a>hv?n:Sv(e*i/t)}function Sv(e){let t=t=>Math.abs(Math.log(t/e));return Ml.reduce((e,n)=>t(n)<t(e)?n:e)}function Cv(e,t,n,r){let i=r/n-1;return{x:Math.round(e.x+t.x*i),y:Math.round(e.y+t.y*i)}}function wv(e,t){if(!e.touches.some(e=>e.id===t))return{state:e,handled:!1};let n=e.touches.filter(e=>e.id!==t),r=e.spent;if(n.length===0)return r?{state:gv,handled:r,done:!0}:{state:gv,handled:r};let i=e.pan?.ids.includes(t)?void 0:e.pan;return{state:{...e,touches:n,pan:i},handled:r}}function Tv({pan:e,touches:t}){let[n,r]=(e?.ids??[]).map(e=>t.find(t=>t.id===e)?.point);return n&&r?[n,r]:void 0}function Ev(e,t){return Math.max(Math.hypot(e.x-t.x,e.y-t.y),1)}function Dv(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}var Ov=o`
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
`,X=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.inCanvas=!1,this.pointerPlace=new To,this.menuBarActive=!1,this.startSize=ea(),this.canvasWidth=this.startSize.width,this.canvasHeight=this.startSize.height,this.pointerDown=!1,this.textBoxHeld=!1,this.textBoxEnded=!1,this.cancelled=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``,this.wheelRemainder={x:0,y:0},this.touches=gv,this.awaitsLayout=!1,this.scrollBars={horizontal:!1,vertical:!1},this.pointerMoveListener=e=>this.throttledPointerMove(e),this.pointerUpListener=e=>this.onPointerUp(e),this.pointerCancelListener=e=>{this.releaseTouchPan(e)||this.onTextBoxPointerCancel(e)},this.onPressDuringIgnoredButton=e=>{let t=rv(e,{isDragging:this.pointerDown||!!this.pictureDrag,isOnPicture:e.target===this.drawingContext.canvas});t&&(this.pressFromMove=e,t===`picture`?this.onPointerDown(e):this.onMarginPointerDown(e))}}get isPointerHeld(){return this.pointerDown||this.cancelled||!!this.pictureDrag}get holdsTextBox(){return this.textBoxHeld}get holdsTypedText(){return this.drawingContext.text.active&&!!this.textArea?.textarea?.value}get endedTextBoxDrag(){return this.textBoxEnded}get scrollPosition(){let{magnifierSize:e}=this.drawingContext,t=this.shadowRoot?.querySelector(`.scroll-container`);return{x:Math.floor((t?.scrollLeft??0)/e),y:Math.floor((t?.scrollTop??0)/e)}}get scrollOffset(){let e=this.shadowRoot?.querySelector(`.scroll-container`);return{x:e?.scrollLeft??0,y:e?.scrollTop??0}}get viewSize(){let e=this.scrollContainer;return{width:e?.clientWidth??0,height:e?.clientHeight??0}}static get styles(){return o`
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
        ${Ov}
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

      /*
       * Printed, the picture lies at the upper left of the area, in its own
       * size and never larger than the area, whatever the zoom and wherever
       * the area is scrolled to. A box that is still selected or a text that
       * is still open, which lie on the second canvas, print with it at
       * their places. Nothing else of the area prints.
       */
      @media print {
        :host,
        * {
          border: 0 !important;
        }

        :host {
          position: relative;
        }

        :not(div.frame, div.scroll-container, div.document, canvas) {
          display: none !important;
        }

        /* The canvases are placed on the area, not on its scrolled part. */
        div.scroll-container {
          container-type: normal;
        }

        canvas.main,
        canvas.preview {
          position: absolute;
          top: 0;
          left: 0;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
          transform: none !important;
        }
      }
    `}get isPointerOverPicture(){return this.pointerPlace.isOverPicture}willUpdate(e){e.has(`menuBarActive`)&&this.pointerPlace.setMenuBarActive(this.menuBarActive);let t=this.drawingContext.tool.instance,n=uh(this.drawingContext),r=t===this.tool&&n!==this.toolSize;this.toolSize=n,r&&this.lastPointerPosition&&!this.cancelled&&!this.pictureDrag&&this.onPointerMove({...this.lastPointerPosition,shiftKey:this.drawingContext.shiftKey});let{magnifierSize:i,selection:a}=this.drawingContext,o=this.magnifierSize!==void 0&&i!==this.magnifierSize;o&&(this.keepScrollPosition(this.magnifierSize??1),this.awaitsLayout=!0,this.magnifierFrame=void 0),this.magnifierSize=i,o&&a&&this.finishTool(),t!==this.tool&&(this.pointerDown&&this.cancel(),this.toolCursor=void 0,this.magnifierFrame=void 0,this.finishTool(),A(this.drawingContext.previewContext),this.tool=t)}keepScrollPosition(e){let t=this.scrollContainer;!this.pendingScroll&&t&&(this.pendingScroll={x:Math.floor(t.scrollLeft/e),y:Math.floor(t.scrollTop/e)})}scrollToPendingPosition(e){let t=this.scrollContainer;if(this.pendingScroll&&t){let{magnifierSize:e}=this.drawingContext;t.scrollLeft=this.pendingScroll.x*e,t.scrollTop=this.pendingScroll.y*e,this.syncScrollBars()}e&&(this.pendingScroll=void 0)}forgetTool(){this.tool=void 0}finishTool(){this.tool?.onFinish?.(this.drawingContext)&&this.drawingContext.history?.commit()}getScreenSize(){let{canvas:e,magnifierSize:t}=this.drawingContext;return{width:`${(e?.width??this.canvasWidth)*t}px`,height:`${(e?.height??this.canvasHeight)*t}px`}}render(){let{magnifierSize:e}=this.drawingContext,t=T({transform:`scale(${e})`}),{width:n,height:r}=this.getScreenSize(),i=T({width:n,height:r,"--grid-size":`${e}px`}),a=T({"grid-template-columns":`3px ${n} 3px`,"grid-template-rows":`3px ${r} 3px`});return h`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.onScroll}"
          @pointerdown="${this.onMarginPointerDown}"
          @pointermove="${this.onPressDuringIgnoredButton}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${a}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${T(this.getMiddleHandleStyle(`column`))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${T(this.getMiddleHandleStyle(`row`))}"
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
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?h`<paint-grid style="${i}"></paint-grid>`:``}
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
    `}renderScrollBars(){let{horizontal:e,vertical:t}=this.scrollBars;return h`
      ${e?h`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${t?h`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
            @wheel="${this.onScrollBarWheel}"
          ></paint-scroll-bar>`:``}
      ${e&&t?h`<div class="scroll-bar-corner"></div>`:``}
    `}onHorizontalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollLeft=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onVerticalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollTop=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onScrollBarWheel(e){let t=this.scrollContainer;if(!t||e.ctrlKey)return;let{deltaX:n,deltaY:r,deltaMode:i}=e,{clientHeight:a,clientWidth:o,scrollHeight:s,scrollWidth:c}=t,l={x:t.scrollLeft,y:t.scrollTop},u={x:C0(n,i,o),y:C0(r,i,a)},d={x:this.wheelRemainder.x+u.x,y:this.wheelRemainder.y+u.y};t.scrollBy({left:d.x,top:d.y});let{prevents:f,remainder:p}=T0({asked:d.x,delta:u.x,moved:t.scrollLeft-l.x,position:l.x,maxPosition:c-o},{asked:d.y,delta:u.y,moved:t.scrollTop-l.y,position:l.y,maxPosition:s-a});this.wheelRemainder=p,f&&e.preventDefault()}layoutScrollBars(){if(!this.frame||!this.documentArea)return;let{horizontal:e,vertical:t}=O0(this.frame.clientWidth,this.frame.clientHeight,this.documentArea.offsetWidth,this.documentArea.offsetHeight);this.awaitsLayout=!1,e!==this.scrollBars.horizontal||t!==this.scrollBars.vertical?this.scrollBars={horizontal:e,vertical:t}:this.scrollToPendingPosition(!0),this.syncScrollBars()}onScroll(){kc(this.drawingContext)&&this.requestUpdate(),this.syncScrollBars()}syncScrollBars(){let e=this.scrollContainer;if(!e)return;let{magnifierSize:t}=this.drawingContext;kv(this.horizontalScrollBar,p0(e.scrollLeft,e.clientWidth,e.scrollWidth,t)),kv(this.verticalScrollBar,p0(e.scrollTop,e.clientHeight,e.scrollHeight,t))}renderSelectionFrame(){let{canvas:e,selection:t,magnifierSize:n,text:r}=this.drawingContext,i=t??sl(r);if(!e||!i||t?.moving)return h``;let{left:a,top:o,right:s,bottom:c,patternOffset:l,handles:u}=_r(i,n);return h`
      <div class="selection-frame">
        <div class="area" style="${T(this.getFrameAreaSize())}">
          <div class="line" style="${T({left:`${a+3}px`,top:`${o+3}px`,width:`${s-a+1}px`,height:`${c-o+1}px`,"background-position":`${-l.x}px ${-l.y}px`})}"></div>
          ${u.map(({x:e,y:t})=>h`<div
                class="handle"
                style="${T({left:`${e-1+3}px`,top:`${t-1+3}px`})}"
              ></div>`)}
          ${this.renderSelectionOutline(3)}
        </div>
      </div>
    `}renderSelectionOutline(e){let{magnifierSize:t,selection:n}=this.drawingContext;return h`${Oc(n).flatMap(n=>Dc(n,t).map(t=>h`<div
            class="outline-stroke"
            style="${T(Av(t,e))}"
          ></div>`))}`}renderPictureOutline(){let e=this.pictureDrag?.size;return e?h`<div class="picture-outline">
      <div class="area" style="${T(this.getFrameAreaSize())}">
        ${this.renderOutline({x:0,y:0,...e},3)}
      </div>
    </div>`:h``}getFrameAreaSize(){let{canvas:e,magnifierSize:t}=this.drawingContext,n=(e?.width??this.canvasWidth)*t,r=(e?.height??this.canvasHeight)*t;return{width:`max(${n+6}px, 100cqw)`,height:`max(${r+6}px, 100cqh)`}}renderOutline(e,t){let{magnifierSize:n}=this.drawingContext,{x:r,y:i,width:a,height:o}=e;return a*n===1||o*n===1?h``:h`<div class="outline" style="${T(Av({x:r*n,y:i*n,width:a*n,height:o*n},t))}"></div>`}renderPictureHandle(e){let t=e===`corner`?void 0:{right:`row`,bottom:`column`}[e],n=T({"--handle-cursor":av[e],...t?this.getMiddleHandleStyle(t):{}});return h`<paint-handle
      data-handle="${e}"
      class="${t?`${t}-middle`:``}"
      style="${n}"
    ></paint-handle>`}getMiddleHandleStyle(e){let{canvas:t,magnifierSize:n}=this.drawingContext,r=(t?.width??this.canvasWidth)*n,i=(t?.height??this.canvasHeight)*n;return e===`row`?{"margin-top":`${sv(i)}px`}:{"margin-left":`${sv(r)}px`}}renderToolCursor(){if(!this.toolCursor)return h``;let{x:e,y:t,size:n,color:r}=this.toolCursor,{magnifierSize:i}=this.drawingContext,a=n*i,o=a<=2,s=T({transform:`translate(${e*i}px, ${t*i}px)`,width:`${a}px`,height:`${a}px`,"border-width":o?`0`:`1px`,"background-color":o?`black`:r});return h`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${T(this.getScreenSize())}">
          <div class="tool-cursor" style="${s}"></div>
        </div>
      </div>
    `}renderMagnifierFrame(){if(!this.magnifierFrame)return h``;let{x:e,y:t,width:n,height:r}=this.magnifierFrame,{magnifierSize:i}=this.drawingContext,a=T({left:`${e*i}px`,top:`${t*i}px`,width:`${n*i}px`,height:`${r*i}px`});return h`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${T(this.getScreenSize())}">
          <div class="magnifier-frame" style="${a}"></div>
        </div>
      </div>
    `}updated(e){e.has(`drawingContext`)&&uc(this.drawingContext),this.updateCursor(),e.has(`scrollBars`)&&this.syncScrollBars(),this.scrollToPendingPosition(e.has(`scrollBars`)||!this.awaitsLayout),this.awaitsLayout&&this.updateComplete.then(()=>this.layoutScrollBars())}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`pointermove`,this.pointerMoveListener),t(`pointerup`,this.pointerUpListener),t(`pointercancel`,this.pointerCancelListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0)}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1),this.stopTouchFrame(),this.touches=gv}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);this.addEventListener(`tool-cursor`,e=>{this.toolCursor=e.detail??void 0}),this.addEventListener(`magnifier-frame`,e=>{let t=e.detail;this.magnifierFrame=this.inCanvas&&t||void 0}),this.addEventListener(`scroll-picture`,e=>{this.pendingScroll=e.detail,this.requestUpdate()}),this.addEventListener(`selection-move`,()=>{this.drawingContext.selection?.outline?this.requestUpdate():uc(this.drawingContext)}),this.addEventListener(`selection-menu`,e=>this.openSelectionMenu(e.detail));let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1;for(let e of[n,r])Us(e,()=>this.drawingContext.blackAndWhite);this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,Tg(this.drawingContext),this.drawingContext.document.dirty=!1,k(this),this.togglePageListeners(!0),G(`*`,e=>{e.key===`Escape`&&w(this)&&this.onEscape(e)});let i=new ResizeObserver(()=>{this.layoutScrollBars(),this.dispatchEvent(new Event(ur,{bubbles:!0}))});this.frame&&this.documentArea&&(i.observe(this.frame),i.observe(this.documentArea)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){if(e===this.pressFromMove)this.pressFromMove=void 0;else if(!this.followTouchPan(e)&&!(this.pictureDrag&&e.pointerId!==this.pictureDrag.pointerId)){if(this.textBoxHeld&&!(e.buttons&1))this.setLastPointerPosition(e),this.endTextBoxDrag(ev(e));else if((this.pointerDown||this.pictureDrag)&&this.isOtherButtonPressed(e)&&(Cf(),!this.tool?.keepsDragOnOtherButton?.()))this.cancel(`other-button`);else if(!this.endReleasedDrag(e)){if(this.pictureDrag)this.movePictureHandle(e);else{if(this.cancelled){if(ev(e)){this.setLastPointerPosition(e);return}this.endCancel()}this.followMove(e)}}}}followMove(e){if($0(e))return;let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}endReleasedDrag(e){if(this.pictureDrag){let t=tv(e,!1);return t&&this.releasePictureHandle(e),t}let t=this.pointerDown&&tv(e,this.previewColor===`secondary`);return t&&this.onPointerUp(e),t}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pressTouchPan(e))return;if(this.pictureDrag||Q0(e)){e.preventDefault();return}e.button===2&&Cf();let t=this.isOnTextBoxFrame(e);if(t&&e.button!==0)e.preventDefault();else if(this.textBoxHeld=t,this.textBoxPointer=t?e.pointerId:void 0,this.drawingContext.text.active&&!t)this.endCancel(),this.setLastPointerPosition(e),this.endText(),e.preventDefault();else{if(this.pointerDown=!0,this.endCancel(),this.setLastPointerPosition(e),this.previewColor=e.button===2?`secondary`:`primary`,t||this.endText(),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}e.preventDefault()}}endText(){this.drawingContext.text.active=!1,qc(this.drawingContext),this.textArea?.commitTextBox(),k(this)}onPointerMove(e){this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e);this.inCanvas&&this.dispatchCoordinates(t,n,this.getScreenPosition(e)),this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.updateCursor()}onPointerUp(e){if(this.releaseTouchPan(e))return;if(this.pictureDrag){e.pointerId===this.pictureDrag.pointerId&&this.releasePictureHandle(e);return}if(e.pointerId===this.textBoxPointer&&(this.textBoxPointer=void 0),!this.pointerDown){this.cancelled&&(this.setLastPointerPosition(e),this.endCancel());return}this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e),r=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n),this.getScreenPosition(e));this.dispatchCoordinates(t,n,this.getScreenPosition(e)),this.textBoxHeld=!1,this.updateCursor(),r?this.drawingContext.history?.commit():r!==!1&&this.drawingContext.history?.commitIfChanged(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n))}cancel(e=`escape`){if(this.pictureDrag){this.cancelPictureDrag();return}let{selection:t,text:n}=this.drawingContext,r=this.pointerDown,i=r&&!this.showsPosition();if(this.pointerDown=!1,!r&&n.active?this.textArea?.discardTextBox():!r&&t?this.finishTool():r?X0(this.tool,this.drawingContext,e):this.tool?.onCancel?.(this.drawingContext),r&&(this.cancelled=!0,this.toolCursor=void 0,this.updateCursor()),this.textBoxHeld?(this.textBoxHeld=!1,this.updateCursor()):this.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0})),this.lastPointerPosition&&!i){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition);this.dispatchCoordinates(e,t,this.getScreenPosition(this.lastPointerPosition))}}showsPosition(){let e=this.lastPointerPosition;if(!e)return!1;let{x:t,y:n}=this.getCoordinates(e);return!this.tool?.hidesPosition?.(t,n,this.drawingContext,this.getScreenPosition(e))}pressPictureHandle(e,t){this.endCancel(),this.pictureDrag={handle:e,pointerId:t.pointerId,press:{x:t.clientX,y:t.clientY},pressedInPicture:this.getScreenPosition(t)},this.previewColor=`primary`,this.setLastPointerPosition(t);try{t.target.setPointerCapture(t.pointerId)}catch{}this.updateCursor(),t.preventDefault()}movePictureHandle(e){this.setLastPointerPosition(e);let t=this.pictureDrag,n={x:e.clientX,y:e.clientY};t&&(t.size||cv(t.press,n))&&this.showPictureSize(lv(t.pressedInPicture,t.press,n))}releasePictureHandle(e){this.movePictureHandle(e);let t=this.pictureDrag?.size;this.pictureDrag=void 0,Qa(this);let{canvas:n,history:r}=this.drawingContext;t&&(t.width!==n?.width||t.height!==n.height)&&(Eg(this.drawingContext,t.width,t.height),r?.commit(),ta(t)),this.requestUpdate(),this.updateCursor()}cancelPictureDrag(){this.cancelled=!0,this.discardPictureDrag()}discardPictureDrag(){this.pictureDrag=void 0,Qa(this),this.requestUpdate(),this.updateCursor()}onLostPointerCapture(e){e.pointerId===this.pictureDrag?.pointerId&&this.discardPictureDrag()}showPictureSize(e){let t=this.pictureDrag,{canvas:n,magnifierSize:r}=this.drawingContext;t&&n&&(t.size||(this.endText(),K(this.drawingContext),A(this.drawingContext.previewContext)),t.size=uv(t.handle,{width:n.width,height:n.height},e,r),this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Za(t.size.width,t.size.height,this),this.requestUpdate())}pressTouchPan(e){let t=this.pointerDown||!!this.pictureDrag,n=t&&this.touches.touches.length===0;if(e.pointerType!==`touch`||n)return!1;let{clientX:r,clientY:i,isPrimary:a,pointerId:o}=e,{magnifierSize:s}=this.drawingContext,c={x:r,y:i},l=_v(this.touches,o,c,a,s);if(this.touches=l.state,l.cancel&&t){let e=this.tool?.keepsDragOnOtherButton?.();this.cancel(e?`escape`:`other-button`)}return l.handled&&e.preventDefault(),l.handled}followTouchPan(e){if(e.pointerType!==`touch`)return!1;let{clientX:t,clientY:n,pointerId:r}=e,i=vv(this.touches,r,{x:t,y:n});return this.touches=i.state,i.state.pan&&this.touchFrame===void 0&&(this.touchFrame=requestAnimationFrame(()=>this.moveTouchView())),i.handled}moveTouchView(){this.touchFrame=void 0;let e=yv(this.touches);this.showTouchFrame(e),e.again&&(this.touchFrame=requestAnimationFrame(()=>this.moveTouchView()))}showTouchFrame({state:e,scrollBy:t,zoom:n}){this.touches=e,t&&this.scrollViewBy(t),n&&this.zoomAt(n.zoom,n.midpoint)}scrollViewBy({x:e,y:t}){let{magnifierSize:n}=this.drawingContext;this.pendingScroll?this.pendingScroll={x:this.pendingScroll.x+e/n,y:this.pendingScroll.y+t/n}:this.scrollContainer?.scrollBy({left:e,top:t})}zoomAt(e,{x:t,y:n}){let{canvas:r,magnifierSize:i}=this.drawingContext,a=this.scrollContainer;if(!r||!a)return;let o=this.pendingScroll,s={x:a.scrollLeft,y:a.scrollTop},c=o?{x:o.x*i,y:o.y*i}:s,{left:l,top:u}=r.getBoundingClientRect(),d=Cv(c,{x:t-l-s.x+c.x,y:n-u-s.y+c.y},i,e);Ll(this.drawingContext,{x:d.x/e,y:d.y/e}),Il(this.drawingContext,e),k(this)}flushTouchFrame({pointerId:e,type:t}){if(this.touches.pan?.ids.includes(e)){this.stopTouchFrame();let e=t===`pointercancel`;this.showTouchFrame(bv(this.touches,e))}}stopTouchFrame(){this.touchFrame!==void 0&&(cancelAnimationFrame(this.touchFrame),this.touchFrame=void 0)}releaseTouchPan(e){if(e.pointerType!==`touch`)return!1;this.flushTouchFrame(e);let t=wv(this.touches,e.pointerId);return this.touches=t.state,t.done&&this.endCancel(),t.handled}endCancel(){this.textBoxEnded=!1,this.cancelled&&(this.cancelled=!1,this.updateCursor())}onEscape(e){if(!e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName.toLowerCase().startsWith(`paint-dialog`))&&!E(this)&&!this.cancelled){if(this.pointerDown&&this.tool?.keepsDragOnEscape?.(e.shiftKey))return;this.cancel()}}isOtherButtonPressed({buttons:e}){return!!(e&(this.previewColor===`primary`?2:1))}setLastPointerPosition({clientX:e,clientY:t,shiftKey:n=!1,ctrlKey:r=!1,metaKey:i=!1}){r||=i,this.lastPointerPosition={clientX:e,clientY:t,shiftKey:n,ctrlKey:r},this.drawingContext.shiftKey=n,this.drawingContext.ctrlKey=r}dispatchCoordinates(e,t,n){if(this.textBoxHeld||this.isOverTextBox(e,t))return;let{canvas:r}=this.drawingContext,i=this.inCanvas&&!this.tool?.hidesPosition?.(e,t,this.drawingContext,n)&&r?{x:Math.max(0,Math.min(r.width,e)),y:Math.max(0,Math.min(r.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:i,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0,this.pointerPlace.move(!0),this.updateCursor()}updateCursor(){let{canvas:e,tool:t}=this.drawingContext;if(!e)return;let n;if(this.pictureDrag)n=av[this.pictureDrag.handle];else if(!this.cancelled&&this.lastPointerPosition&&this.tool?.getCursor){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition),r=this.getScreenPosition(this.lastPointerPosition);n=this.tool.getCursor(e,t,this.drawingContext,r)}e.style.cursor=pv({heldHandle:this.pictureDrag&&n,cancelled:this.cancelled,menuBarActive:this.menuBarActive,spotPointer:n,toolPointer:t.cursor}),this.textBoxHeld&&n?this.textArea?.style.setProperty(`--held-cursor`,n):this.textArea?.style.removeProperty(`--held-cursor`),this.scrollContainer&&(this.scrollContainer.style.cursor=n??``),e.parentElement&&e.parentElement.classList.toggle(`fixed-cursor`,!!n||this.cancelled)}onMarginPointerDown(e){if(this.pressTouchPan(e))return;if(Q0(e)){this.isInTextBoxField(e)||e.preventDefault();return}let t=this.getPictureHandle(e);this.isOnFrameInMargin(e)?this.onPointerDown(e):t&&e.button===0&&!this.pointerDown&&!this.pictureDrag&&this.pressPictureHandle(t,e)}onMarginContextMenu(e){(this.isOnFrameInMargin(e)||this.getPictureHandle(e))&&e.preventDefault()}getPictureHandle({target:e}){return e instanceof HTMLElement?ov(e.dataset.handle):void 0}isOnFrameInMargin(e){let{canvas:t,magnifierSize:n,selection:r}=this.drawingContext;return!t||e.target===t?!1:r?!!yr(_r(r,n),this.getScreenPosition(e)):this.isOnTextBoxFrame(e)}openSelectionMenu({point:e,onPress:t}){let{canvas:n,magnifierSize:r}=this.drawingContext;if(!n)return;t&&(this.pointerDown=!1);let{left:i,top:a}=n.getBoundingClientRect();this.dispatchEvent(new CustomEvent(`open-context-menu`,{detail:{x:i+e.x*r,y:a+e.y*r},bubbles:!0,composed:!0}))}onPointerLeave(e){this.inCanvas=!1,this.pointerPlace.move(!1),this.toolCursor=void 0,this.magnifierFrame=void 0,e&&this.isOverTextBox(...this.getTextBoxPixel(e))||this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}releaseTextBox(){this.textBoxHeld&&(this.endTextBoxDrag(!0),this.textBoxEnded=!0)}onTextBoxPointerCancel({pointerId:e}){e===this.textBoxPointer&&(this.textBoxPointer=void 0,this.endTextBoxDrag(!1),this.endCancel())}endTextBoxDrag(e){let t=this.lastPointerPosition;if(!this.textBoxHeld||!t)return;let{x:n,y:r}=this.getCoordinates(t);this.tool?.onPointerUp?.(...this.getToolEventArgs(n,r),this.getScreenPosition(t)),this.pointerDown=!1,this.textBoxHeld=!1,this.cancelled=e,this.updateCursor()}isInTextBoxField(e){return!!this.textArea&&e.composedPath().includes(this.textArea)}isOnTextBoxFrame(e){let{magnifierSize:t,text:n}=this.drawingContext,r=sl(n);return!!r&&!!fl(r,t,this.getScreenPosition(e))}isOverTextBox(e,t){let{magnifierSize:n,text:r}=this.drawingContext,i=sl(r);if(!i)return!1;let a=e>=i.x&&e<i.x+i.width&&t>=i.y&&t<i.y+i.height,o={x:e*n,y:t*n};return a||!!fl(i,n,o)}getTextBoxPixel(e){let{x:t,y:n}=this.getCoordinates(e);return[t,n]}getScreenPosition({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:e-n,y:t-r}}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};N([y()],X.prototype,`drawingContext`,void 0),N([y({attribute:!1})],X.prototype,`inCanvas`,void 0),N([y({attribute:!1})],X.prototype,`menuBarActive`,void 0),N([y({attribute:!1})],X.prototype,`tool`,void 0),N([y({attribute:!1})],X.prototype,`canvasWidth`,void 0),N([y({attribute:!1})],X.prototype,`canvasHeight`,void 0),N([x(`paint-text-area`)],X.prototype,`textArea`,void 0),N([b()],X.prototype,`toolCursor`,void 0),N([b()],X.prototype,`magnifierFrame`,void 0),N([b()],X.prototype,`scrollBars`,void 0),N([x(`div.frame`)],X.prototype,`frame`,void 0),N([x(`div.scroll-container`)],X.prototype,`scrollContainer`,void 0),N([x(`div.document`)],X.prototype,`documentArea`,void 0),N([x(`paint-scroll-bar[orientation="horizontal"]`)],X.prototype,`horizontalScrollBar`,void 0),N([x(`paint-scroll-bar[orientation="vertical"]`)],X.prototype,`verticalScrollBar`,void 0),X=N([v(`paint-canvas`)],X);function kv(e,{position:t,visible:n,content:r}){e&&(e.position=t,e.visible=n,e.content=r)}function Av({x:e,y:t,width:n,height:r},i){return{left:`${e+i}px`,top:`${t+i}px`,width:`${n}px`,height:`${r}px`,"background-position":`${-(Math.abs(e)%2)}px ${-(Math.abs(t)%2)}px`}}var jv=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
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
    `}render(){return h`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        ?blackAndWhite="${this.drawingContext.blackAndWhite}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>h` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,cc(this.drawingContext,e),k(this)}}};N([y()],jv.prototype,`drawingContext`,void 0),jv=N([v(`paint-color-box`)],jv);function Mv(e,t,n){let r=za(e);if(!r)return;let{path:i,size:a}=Ka(ja(r),t,n);return h`<svg
    width="${a}"
    height="${a}"
    viewBox="0 0 ${a} ${a}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${a}" height="${a}" fill="#fff" />
    <path d="${i}" fill="#000" />
  </svg>`}var Nv=13,Pv=class extends _{constructor(){super(),this.drawingContext=M,this.index=0,this.addEventListener(`click`,()=>{this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{N_(this.drawingContext,`left`,this.index)}),this.addEventListener(`mousedown`,e=>{e.button===2&&e.detail===2&&(Cf(),N_(this.drawingContext,`right`,this.index))})}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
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
    `}dispatchColorEvent(e){e===`secondary`?cc(this.drawingContext,this.color):(this.drawingContext.selectedPaletteIndex=this.index,this.drawingContext.colors.primary=this.color),k(this)}render(){let e=this.drawingContext.blackAndWhite?Mv(this.color,Nv,1):void 0;return h`<div
      class="frame"
      style="${T({"background-color":this.color})}"
    >
      ${e}
    </div>`}};N([y()],Pv.prototype,`drawingContext`,void 0),N([y({type:Number})],Pv.prototype,`index`,void 0),Pv=N([v(`paint-color-picker`)],Pv);var Fv=11,Iv=class extends _{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``,this.blackAndWhite=!1}static get styles(){return o`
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
    `}render(){return h`
      <div class="frame">
        <div class="color primary">
          <div
            style="${T({"background-color":this.primaryColor})}"
          >
            ${this.renderPattern(this.primaryColor)}
          </div>
        </div>
        <div class="color secondary">
          <div
            style="${T({"background-color":this.secondaryColor})}"
          >
            ${this.renderPattern(this.secondaryColor)}
          </div>
        </div>
      </div>
    `}renderPattern(e){return this.blackAndWhite?Mv(e,Fv,0):void 0}};N([y()],Iv.prototype,`primaryColor`,void 0),N([y()],Iv.prototype,`secondaryColor`,void 0),N([y({type:Boolean})],Iv.prototype,`blackAndWhite`,void 0),Iv=N([v(`paint-color-switcher`)],Iv);var Lv=class extends _{constructor(...e){super(...e),this.entries=[],this.value=``,this.editable=!1,this.symbol=!1,this.rowHeight=13,this.open=!1,this.highlighted=-1,this.first=0,this.keyed=!1,this.documentPointerDown=e=>{e.composedPath().includes(this)||this.closeList()}}static get styles(){return o`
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
    `}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}focus(){let{field:e}=this;e?.focus({preventScroll:!0}),e instanceof HTMLInputElement&&e.select()}takeText(){let e=this.field;if(e instanceof HTMLInputElement&&e.value!==this.value)return e.value}reset(){let e=this.field;e instanceof HTMLInputElement&&(e.value=this.value)}willUpdate(e){super.willUpdate(e);let t=e.get(`entries`);if(!t||!this.open)return;let n=e=>e<0?e:this.entries.indexOf(t[e]);this.highlighted=n(this.highlighted);let r=Math.max(0,n(this.first));this.first=o1(Math.max(0,this.highlighted),r,this.entries.length)}updated(e){super.updated(e);let t=this.field;e.has(`value`)&&t instanceof HTMLInputElement&&t.value!==this.value&&(t.value=this.value)}render(){return h`<div class="inner">
        ${this.editable?h`<input
                class="field"
                .value="${this.value}"
                @keydown="${this.onKeyDown}"
                @blur="${this.onInputBlur}"
              />`:h`<div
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
      ${this.open?this.renderList():``}`}renderSymbol(){return this.symbol?h`<svg class="symbol" viewBox="0 0 12 12">
      <path
        fill="#808080"
        d="M0,0h8v1H0zM0,1h2v1H0zM3,1h2v1H3zM6,1h2v1H6zM0,2h1v2H0zM3,2h2v1H3zM7,2h1v1H7zM3,3h1v4H3zM3,7h2v1H3zM1,8h6v1H1z"
      />
      <path
        fill="#000"
        d="M4,3h8v1H4zM4,4h2v1H4zM7,4h2v1H7zM10,4h2v1H10zM4,5h1v2H4zM7,5h3v2H7zM11,5h1v2H11zM7,7h2v4H7zM5,11h6v1H5z"
      />
    </svg>`:h``}renderList(){let e=this.entries.slice(this.first,this.first+5),t=`${this.rowHeight}px`;return h`<div
      class="list"
      style="${T({height:`${5*this.rowHeight+2}px`})}"
      @pointerdown="${this.keepFocus}"
    >
      <div class="entries">
        ${e.map((e,n)=>h`<div
              class="entry ${this.first+n===this.highlighted?`highlighted`:``}"
              style="${T({height:t})}"
              @pointermove="${()=>this.highlighted=this.first+n}"
              @click="${()=>this.choose(this.first+n)}"
            >
              ${this.renderSymbol()}${e}
            </div>`)}
      </div>
      ${this.entries.length>5?h`<paint-scroll-bar
              .position="${this.first}"
              .visible="${5}"
              .content="${this.entries.length}"
              @scroll-position="${e=>this.first=e.detail}"
            ></paint-scroll-bar>`:``}
    </div>`}keepFocus(e){e.preventDefault(),this.focus()}onPress(e){if(e.button!==0)e.preventDefault();else if(this.keepFocus(e),this.open){let e=this.field;e instanceof HTMLInputElement&&!this.keyed&&(e.value=``),this.closeList()}else this.openList()}openList(){let e=this.entries.indexOf(this.value);this.highlighted=this.editable?-1:e,this.keyed=!1;let t=this.field;t instanceof HTMLInputElement&&t.select(),this.first=o1(Math.max(0,e),Math.max(0,e),this.entries.length),this.open=!0,document.addEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}closeList(){this.open=!1,document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}highlight(e){e===this.highlighted||e<0||(this.highlighted=e,this.keyed=!0,this.first=o1(e,this.first,this.entries.length),this.showEntry(e),this.editable||this.tell(`entry-highlight`,this.entries[e]))}choose(e){this.closeList(),e>=0&&(this.showEntry(e),this.tell(`entry-choose`,this.entries[e]))}showEntry(e){let t=this.field;t instanceof HTMLInputElement&&(t.value=this.entries[e],t.select())}tell(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onKeyDown(e){if(e.altKey||e.ctrlKey||e.metaKey)return;if(!this.open){this.onClosedKey(e);return}let{key:t}=e;if(t===`Escape`||t===`Tab`)this.closeList();else{if(t===`Enter`)this.editable?this.closeList():this.choose(this.highlighted);else{let e=this.getEntryAfter(t);if(e===void 0)return;this.highlight(e)}e.preventDefault(),e.stopPropagation()}}onClosedKey(e){if(this.editable)return;this.highlighted=this.entries.indexOf(this.value);let t=this.getEntryAfter(e.key);t!==void 0&&(this.highlight(t),e.preventDefault())}getEntryAfter(e){let{editable:t,entries:n,field:r,highlighted:i}=this;if(t&&(e===`Home`||e===`End`))return;let a=i<0&&r instanceof HTMLInputElement?n.indexOf(r.value):i,o=e.length===1&&!t;return i1(e,a,n.length)??(o?a1(n,a,e):void 0)}onInputBlur(){if(this.closeList(),!this.isConnected||!document.hasFocus())return;let e=this.takeText();e!==void 0&&this.tell(`field-commit`,e)}};N([y({attribute:!1})],Lv.prototype,`entries`,void 0),N([y()],Lv.prototype,`value`,void 0),N([y({type:Boolean,reflect:!0})],Lv.prototype,`editable`,void 0),N([y({type:Boolean,reflect:!0})],Lv.prototype,`symbol`,void 0),N([y({type:Number})],Lv.prototype,`rowHeight`,void 0),N([y({type:Boolean,reflect:!0})],Lv.prototype,`open`,void 0),N([b()],Lv.prototype,`highlighted`,void 0),N([b()],Lv.prototype,`first`,void 0),N([x(`.field`)],Lv.prototype,`field`,void 0),Lv=N([v(`paint-combo-box`)],Lv);var Rv=class extends _{static get styles(){return o`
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
    `}render(){return h``}};Rv=N([v(`paint-grid`)],Rv);var zv=class extends _{static get styles(){return o`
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
    `}render(){return h``}};zv=N([v(`paint-handle`)],zv);var Bv=class extends _{constructor(...e){super(...e),this.corners=`none`}static get styles(){return o`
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
    `}render(){return h`<slot></slot>`}};N([y({reflect:!0})],Bv.prototype,`corners`,void 0),Bv=N([v(`paint-inset-container`)],Bv);function Vv({instance:e,entries:t},n){return!!(t||e&&(!e.canExecute||e.canExecute(n)))}function Hv(e,t,{key:n,ctrlKey:r,metaKey:i},a){switch(n){case`ArrowDown`:return Uv(e,t,1);case`ArrowUp`:return Uv(e,t,-1);case`Enter`:return Wv(e[t],t,a);case`Escape`:case`Alt`:case`F10`:return{type:`close`}}if(n.length!==1||r||i)return{type:`none`};let o=e.some(e=>!(`separator`in e)&&e.mnemonic),s=o?({mnemonic:e})=>e??``:({caption:e})=>e.charAt(0),c=e.flatMap((e,t)=>!(`separator`in e)&&s(e).toLowerCase()===n.toLowerCase()?[t]:[]);return!o&&c.length>1?{type:`close`}:c.length===0?{type:`none`}:Wv(e[c[0]],c[0],a)}function Uv(e,t,n){let r=e.length,i=t<0&&n<0?r:t;for(let t=0;t<r;t++)if(i=(i+n+r)%r,!(`separator`in e[i]))return{type:`highlight`,index:i};return{type:`none`}}function Wv(e,t,n){return e&&!(`separator`in e)&&n(e)?{type:`choose`,index:t}:{type:`close`}}var Gv,Z=Gv=class extends _{static get styles(){return o`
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
    `}constructor(){super(),this.entries=[],this.drawingContext=M,this.hideShortcuts=!1,this.highlighted=-1,this.controlled=!1,this.level=0,this.fitsPage=!1,this.byPointer=!1,this.openSubmenu=-1,this.subHighlighted=-1,this.addEventListener(`click`,e=>e.stopPropagation()),this.addEventListener(`action-executed`,()=>this.highlighted=-1)}updated(e){super.updated(e),this.fitsPage&&this.keepOnPage()}keepOnPage(){this.style.marginLeft=``,this.style.marginTop=``;let{left:e,top:t,width:n,height:r}=this.getBoundingClientRect(),i=Number.parseFloat(getComputedStyle(this).width),a=this.parentElement?.getBoundingClientRect(),o=this.level===1?this.getRootNode().host:void 0,s=document.documentElement,c=jt({left:e,top:t,width:n,height:r,...o?{menuLeft:o.getBoundingClientRect().left,entry:a}:{title:a,byPointer:this.byPointer},pageWidth:s.clientWidth,pageHeight:s.clientHeight,scale:Mt(n,i)});c.x!==0&&(this.style.marginLeft=`${c.x}px`),c.y!==0&&(this.style.marginTop=`${c.y}px`);let l=this.getBoundingClientRect();Math.sign(l.left-e)!==Math.sign(c.x)&&(this.style.marginLeft=``),Math.sign(l.top-t)!==Math.sign(c.y)&&(this.style.marginTop=``)}render(){return h` <div
      class="frame"
      role="menu"
      tabindex="-1"
      aria-label="${this.label??g}"
      aria-activedescendant="${this.highlighted<0?g:`entry-${this.highlighted}`}"
    >
      ${this.entries.map((e,t)=>this.getMenuEntry(e,t))}
    </div>`}getMenuEntry(e,t){if(`separator`in e)return h` <paint-ruler role="separator"></paint-ruler>`;let n=!!e.instance?.isChecked;return h`
      <div
        id="entry-${t}"
        class="${this.getEntryClass(e,t)}"
        role="${n?`menuitemcheckbox`:`menuitem`}"
        aria-checked="${n?this.isChecked(e):g}"
        aria-disabled="${this.isDisabled(e)}"
        aria-haspopup="${e.entries?`menu`:g}"
        aria-expanded="${e.entries?t===this.openSubmenu:g}"
        aria-label="${e.entries?e.caption:g}"
        @click="${n=>this.onClick(n,e,t)}"
        @pointerup="${n=>this.onPointerUp(n,e,t)}"
        @pointerenter="${e=>this.highlightUnderPointer(e,t)}"
        @pointermove="${n=>this.onPointerMove(n,e,t)}"
        @pointerdown="${e=>this.highlightUnderPointer(e,t)}"
        @pointerleave="${e=>this.onPointerLeave(e)}"
      >
        <span class="selection">
          ${this.isChecked(e)?h` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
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
        <span>${P(e.caption,e.mnemonic)}</span>
        ${this.renderShortcut(e)}
        <span class="opener">
          ${e.entries?h` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                ${this.renderSubmenu(e,t)}`:``}
        </span>
      </div>
    `}renderSubmenu(e,t){return t===this.openSubmenu?h`<paint-menu
          class="submenu"
          ?controlled="${this.controlled}"
          ?fitsPage="${this.fitsPage}"
          level="1"
          .highlighted="${this.subHighlighted}"
          .label="${e.caption}"
          .entries="${e.entries??[]}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu>`:h``}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled(e){return!Vv(e,this.drawingContext)}handleKey(e){let t=Hv(this.entries,this.highlighted,e,e=>Vv(e,this.drawingContext));return t.type===`highlight`?this.highlight(t.index):t.type===`choose`&&this.execute(this.entries[t.index]),t.type===`close`}takeFocus(){this.renderRoot.querySelector(`div.frame`)?.focus({preventScroll:!0})}getEntryClass(e,t){return[`menu-entry`,e.isDefault?`default`:``,this.isDisabled(e)?`disabled`:``,t===this.highlighted?`highlighted`:``].join(` `)}highlight(e){this.highlighted=e;let t=this.entries[e];this.setHelpText(t&&`helpText`in t?t.helpText:void 0)}highlightUnderPointer(e,t){this.isFromSubmenu(e)||(this.controlled?this.tell(`highlight`,t,e):this.highlighted!==t&&this.highlight(t))}onPointerMove(e,t,n){this.highlightUnderPointer(e,n),!this.controlled&&!this.isFromSubmenu(e)&&iv(e)&&this.execute(t)}onPointerLeave(e){this.controlled?this.tell(`leave`,-1,e):this.highlight(-1)}onPointerUp(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`release`,n,e):e.button===2&&this.execute(t))}onClick(e,t,n){this.isFromSubmenu(e)||(this.controlled?this.tell(`click`,n,e):this.execute(t))}isFromSubmenu(e){let t=e.composedPath();if(t.slice(0,t.indexOf(this)).some(e=>e instanceof Gv))return!0;let n=this.renderRoot.querySelector(`paint-menu`)?.getBoundingClientRect();return!!n&&e.clientX>=n.left&&e.clientX<n.right&&e.clientY>=n.top&&e.clientY<n.bottom}tell(e,t,n){let r=`pointerType`in n?n.pointerType:`mouse`;this.dispatchEvent(new CustomEvent(`menu-pointer`,{detail:{type:e,level:+!!this.level,index:t,button:n.button,pointerType:String(r),clientX:n.clientX,clientY:n.clientY},bubbles:!0,composed:!0}))}renderShortcut({shortcut:e}){return this.hideShortcuts||!e?h`<span></span>`:h`<span class="shortcut">${e}</span>`}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};N([y()],Z.prototype,`entries`,void 0),N([y()],Z.prototype,`drawingContext`,void 0),N([y({type:Boolean})],Z.prototype,`hideShortcuts`,void 0),N([y()],Z.prototype,`label`,void 0),N([b()],Z.prototype,`highlighted`,void 0),N([y({type:Boolean})],Z.prototype,`controlled`,void 0),N([y({type:Number})],Z.prototype,`level`,void 0),N([y({type:Boolean})],Z.prototype,`fitsPage`,void 0),N([y({type:Boolean})],Z.prototype,`byPointer`,void 0),N([y({type:Number})],Z.prototype,`openSubmenu`,void 0),N([y({type:Number})],Z.prototype,`subHighlighted`,void 0),Z=Gv=N([v(`paint-menu`)],Z);var Q={item:-1,open:!1,highlight:-1,sub:-1,subHighlight:-1,subActive:!1},Kv={left:2,top:2,right:1,bottom:1};function qv(e,t){if(!e||!t)return!0;let n=t.x-e.x,r=t.y-e.y,{left:i,top:a,right:o,bottom:s}=Kv;return n>=-i&&n<=o&&r>=-a&&r<=s}var Jv=e=>!!e&&!(`separator`in e)&&!!e.entries,Yv=(e,t)=>e[t]?.entries??[],Xv=e=>e.findIndex(e=>!(`separator`in e));function Zv(e,t,n){return{...Q,item:t,open:!0,highlight:n?Xv(Yv(e,t)):-1}}function Qv(e,t){let n=et(t);return n?e.findIndex(({mnemonic:e})=>e?.toLowerCase()===n):-1}function $v(e,t,n,r=NaN,i=`mouse`,a){let o=i===`touch`?NaN:r;if(e.open&&e.item===n){let t=e.touchOpened===n,r=o-(e.openedAt??NaN)<500&&qv(e.openedFrom,a);return{...e,closeAtRelease:!t&&!r,openedAt:void 0,openedFrom:void 0,touchOpened:void 0,armed:void 0}}return{...Zv(t,n,!1),openedAt:o,openedFrom:a}}function ey(e){return e.closeAtRelease?Q:ty(e)}function ty(e){return e.touchOpened===void 0?e:{...e,touchOpened:void 0}}function ny(e,t,n,r=`mouse`){return e.item<0||e.item===n?e:e.open?{...Zv(t,n,!1),closeAtRelease:e.closeAtRelease,touchOpened:r===`touch`?n:void 0}:{...e,item:n}}function ry(e,t,n){if(t===1)return[{...e,highlight:e.sub,subHighlight:n,subActive:!0},!1];if(n===e.highlight)return[e.subActive?{...e,subActive:!1,subHighlight:-1}:e,!1];let r=n===e.sub;return[{...e,highlight:n,...r?{sub:-1,subHighlight:-1,subActive:!1}:{}},!0]}function iy(e,t){return t===1?{...e,subHighlight:-1}:e.sub>=0&&e.sub===e.highlight?e:{...e,highlight:-1}}function ay(e,t){let n=Yv(t,e.item),r=e.open&&Jv(n[e.highlight])?e.highlight:-1;return r===e.sub?e:{...e,sub:r,subHighlight:-1,subActive:!1}}function oy(e,t,n){return Jv(Yv(t,e.item)[n])?{...e,highlight:n,sub:n,subHighlight:-1}:e}function sy(e,t,n,r,i){let a=Yv(t,e.item),o=(n===1?a[e.sub]?.entries??[]:a)[r];return!o||`separator`in o||o.entries||!i(o)?{state:e}:{state:Q,choose:o}}function cy(e){return e.open?Q:e}function ly(e,t){return t===2&&e.open?e:e.item<0?{...e,armed:void 0}:Q}function uy(e,t){return t===2&&e.open}function dy(e,t,n,r){if(r===`up`)return e.armed&&n.key===e.armed?{...Q,item:0}:e;if(n.key===`Alt`||n.key===`F10`)return{...e,armed:n.key};let i=n.altKey&&!n.ctrlKey&&!n.metaKey?Qv(t,n):-1;return i>=0?Zv(t,i,!0):{...e,armed:void 0}}var fy=(e,t,n)=>(t+n+e.length)%e.length,py=e=>(e.ctrlKey||e.metaKey)&&!e.altKey&&!!et(e);function my(e,t,n){switch(n.key){case`ArrowRight`:case`ArrowLeft`:return{...e,item:fy(t,e.item,n.key===`ArrowRight`?1:-1)};case`ArrowDown`:case`ArrowUp`:case`Enter`:return Zv(t,e.item,!0);case`Escape`:case`Alt`:case`F10`:return Q}if(py(n))return Q;if(n.ctrlKey||n.metaKey||!n.altKey&&n.key.length!==1)return e;let r=Qv(t,n);return r>=0?Zv(t,r,!0):Q}function hy(e,t){if(e.sub>=0){if(e.subActive&&e.subHighlight<0){let n=Yv(t,e.item)[e.sub].entries;return{...e,subHighlight:Xv(n)}}return{...e,sub:-1,subHighlight:-1,subActive:!1}}return{...Q,item:e.item}}function gy(e,t){let n=Yv(t,e.item)[e.highlight];return{...e,sub:e.highlight,subHighlight:Xv(n.entries),subActive:!0}}function _y(e,t,n){let r=e.sub>=0&&e.subActive;if(!n&&r)return{...e,sub:-1,subHighlight:-1,subActive:!1};let i=Yv(t,e.item);return n&&!r&&e.sub<0&&Jv(i[e.highlight])?gy(e,t):Zv(t,fy(t,e.item,n?1:-1),!0)}function vy(e,t,n,r){switch(n.key){case`Escape`:return{state:hy(e,t)};case`Alt`:case`F10`:return{state:Q};case`ArrowLeft`:case`ArrowRight`:return{state:_y(e,t,n.key===`ArrowRight`)}}let i=n.altKey?Qv(t,n):-1;return i>=0?{state:Zv(t,i,!0)}:n.altKey?{state:e}:yy(e,t,n,r)}function yy(e,t,n,r){let i=Yv(t,e.item),a=e.sub>=0&&e.subActive,o=a?i[e.sub].entries:i,s=Hv(o,a?e.subHighlight:e.highlight,n,r);switch(s.type){case`highlight`:return{state:a?{...e,subHighlight:s.index}:{...e,highlight:s.index,sub:-1,subHighlight:-1,subActive:!1}};case`choose`:return by(e,t,o[s.index],{inSub:a,index:s.index});case`close`:return{state:Q};default:return{state:e}}}function by(e,t,n,{inSub:r,index:i}){return!r&&n.entries?{state:gy({...e,highlight:i},t)}:{state:Q,choose:n}}function xy(e,t,n,r,i){return n.repeat&&(n.key===`Alt`||n.key===`F10`)?{state:e}:e.item<0?{state:dy(e,t,n,r)}:r===`up`?{state:e}:ug(n)?{state:Q,choose:Sy(t)}:e.open?vy(e,t,n,i):{state:my(e,t,n)}}function Sy(e){return e.flatMap(e=>e.entries??[]).find(e=>`caption`in e&&e.caption===`Help Topics`)}function Cy(e,t){if(e.item<0)return;let n=Yv(t,e.item),r=n[e.sub],i=e.subHighlight>=0&&r?.entries?r.entries[e.subHighlight]:n[e.highlight];return e.open&&i&&!(`separator`in i)?i.helpText:``}function wy(e){return e.item>=0||e.armed?Q:e}function $({item:e}){return e>=0}var Ty=e=>e instanceof HTMLTextAreaElement||e instanceof HTMLInputElement&&![`button`,`checkbox`,`radio`].includes(e.type)||e instanceof HTMLElement&&e.isContentEditable,Ey=class extends _{constructor(...e){super(...e),this.entries=[],this.drawingContext=M,this.state=Q,this.heldFromBar=!1,this.openedByPointer=!1,this.keepsContextMenu=!1,this.focusBefore=null,this.keyDownListener=e=>this.onKey(e,`down`),this.keyUpListener=e=>this.onKey(e,`up`),this.pointerDownListener=e=>this.onPagePointerDown(e),this.pointerUpListener=e=>this.onPagePointerUp(e),this.pointerCancelListener=()=>this.onPointerEnd(),this.contextMenuListener=e=>this.onPageContextMenu(e),this.resizeListener=()=>this.close(),this.blurListener=()=>this.onWindowBlur(),this.visibilityListener=()=>{document.hidden&&this.onWindowBlur()},this.isEnabled=e=>Vv(e,this.drawingContext)}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`keyup`,this.keyUpListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`pointerup`,this.pointerUpListener,!0),window.addEventListener(`pointercancel`,this.pointerCancelListener,!0),window.addEventListener(`contextmenu`,this.contextMenuListener,!0),window.addEventListener(`resize`,this.resizeListener),window.addEventListener(`blur`,this.blurListener),document.addEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity=Pn(e=>{e!==`press`&&!w(this)&&this.close()})}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`keyup`,this.keyUpListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`pointerup`,this.pointerUpListener,!0),window.removeEventListener(`pointercancel`,this.pointerCancelListener,!0),window.removeEventListener(`contextmenu`,this.contextMenuListener,!0),window.removeEventListener(`resize`,this.resizeListener),window.removeEventListener(`blur`,this.blurListener),document.removeEventListener(`visibilitychange`,this.visibilityListener),this.stopFollowingActivity?.(),clearTimeout(this.subMenuTimer)}render(){let{state:e}=this;return h`
      <ul
        role="menubar"
        @contextmenu="${e=>e.preventDefault()}"
        @menu-pointer="${e=>this.onMenuPointer(e.detail)}"
      >
        ${this.entries.map((t,n)=>h`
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
              ${P(t.caption,t.mnemonic)}
              ${e.open&&e.item===n?h`<paint-menu
                      controlled
                      fitsPage
                      ?byPointer="${this.openedByPointer}"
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
    `}updated(e){let t=e.get(`state`);if(!t)return;let{state:n}=this;n.open&&(!t.open||t.item!==n.item)&&this.takeFocus(t.item<0||!t.open),$(t)!==$(n)&&this.dispatchEvent(new CustomEvent(`menu-bar-active`,{detail:$(n),bubbles:!0,composed:!0}));let r=Cy(n,this.entries);($(t)||$(n))&&(r===this.helpText&&$(n)||this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:r,bubbles:!0,composed:!0}))),this.helpText=r}close(){this.setState(Q)}setState(e,t=!1){e.open&&(!this.state.open||e.item!==this.state.item)&&(this.openedByPointer=t),$(e)&&e.open||clearTimeout(this.subMenuTimer),e.open||this.restoreFocus(),this.state=e}setStateByPointer(e){this.setState(e,!0)}apply({state:e,choose:t}){this.setState(e);let n=t?.instance?.execute;t&&n&&this.isEnabled(t)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:n.bind(t.instance),bubbles:!0,composed:!0}))}release(e,t){let n=this.state.open;this.apply(`state`in e?e:{state:e}),n&&!this.state.open&&e0(t)&&t0()}onWindowBlur(){this.setState(wy(this.state))}restartSubMenuDelay(){clearTimeout(this.subMenuTimer),this.subMenuTimer=setTimeout(()=>{this.setState(ay(this.state,this.entries))},400)}onItemPointerDown(e,t){if(!this.isOnItem(e)||E(this))return;let n=e.target;n.hasPointerCapture?.(e.pointerId)&&n.releasePointerCapture(e.pointerId),this.resting=void 0,e.button===0&&(this.heldFromBar=!0,this.setStateByPointer($v(this.state,this.entries,t,e.timeStamp,e.pointerType,{x:e.clientX,y:e.clientY})))}onItemPointerUp(e){this.isOnItem(e)&&e.button===0&&this.release(ey(this.state),e.pointerType)}onItemEnter(e,t){this.setStateByPointer(ny(this.state,this.entries,t,e.pointerType))}onMenuPointer(e){if(this.isResting(e))return;let{type:t,level:n,index:r,button:i,pointerType:a}=e,{state:o,entries:s}=this;if(t===`highlight`){let[e,t]=ry(o,n,r);this.setState(e),t&&this.restartSubMenuDelay()}else t===`leave`?this.setState(iy(o,n)):t===`click`&&n===0?this.setState(oy(o,s,r)):t===`release`&&i===0&&this.release(sy(o,s,n,r,this.isEnabled),a)}isResting({type:e,clientX:t,clientY:n}){let{resting:r}=this;if(!r||e===`release`||e===`click`)return this.resting=void 0,!1;let i=`${t},${n}`;return r.at===void 0||i===r.at?(r.at=i,!0):(this.resting=void 0,!1)}isOnItem(e){let{menu:t}=this;if(!t||!e.composedPath().includes(t))return!0;let n=e.currentTarget,r=t=>e.clientX>=t.left&&e.clientX<t.right&&e.clientY>=t.top&&e.clientY<t.bottom;return r(n.getBoundingClientRect())&&!r(t.getBoundingClientRect())}isOnBar(e){let t=new Set(this.shadowRoot?.querySelectorAll(`li`));return e.composedPath().some(e=>t.has(e))}onPagePointerDown(e){this.isOnBar(e)?this.heldFromBar=e.button===0:uy(this.state,e.button)?(e.preventDefault(),e.stopImmediatePropagation(),this.keepsContextMenu=!0):this.setState(ly(this.state,e.button))}onPagePointerUp(e){this.onPointerEnd(),this.heldFromBar&&!this.isOnBar(e)&&this.release(cy(this.state),e.pointerType),e.button===0&&(this.heldFromBar=!1)}onPointerEnd(){let e=ty(this.state);e!==this.state&&(this.state=e)}onPageContextMenu(e){(this.state.open||this.keepsContextMenu)&&(e.preventDefault(),e.stopImmediatePropagation()),this.keepsContextMenu=!1}mayTakeKey(e){if(!w(this)||E(this)||uu()||jl(this.drawingContext)||e.isComposing||lg(e))return!1;let t=e.composedPath(),n=t[0],r=t.includes(this.getApp()),i=n===window||n===document||n===document.body||n===document.documentElement;if(!r&&!i)return!1;let a=e.key===`Dead`||e.key.length===1&&!/^[a-z]$/i.test(e.key);return!(e.altKey&&a&&Ty(n))}getApp(){return this.getRootNode().host??this}onKey(e,t){let n=this.state;if(!$(n)&&!this.mayTakeKey(e)){n.armed&&this.setState({...n,armed:void 0});return}let r=xy(n,this.entries,e,t,this.isEnabled);this.apply(r);let i=r.state;i.open&&(i.item!==n.item||i.sub!==n.sub)&&(this.resting={}),(t===`down`&&$(n)||!$(n)&&$(r.state)||t===`down`&&e.key===`F10`)&&(e.preventDefault(),e.stopImmediatePropagation())}async takeFocus(e){e&&(this.focusBefore=C());let{menu:t}=this;await t?.updateComplete,t?.isConnected&&t.takeFocus()}restoreFocus(){let e=this.focusBefore;this.focusBefore=null,this.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}};N([y({attribute:!1})],Ey.prototype,`entries`,void 0),N([y({attribute:!1})],Ey.prototype,`drawingContext`,void 0),N([b()],Ey.prototype,`state`,void 0),N([x(`paint-menu`)],Ey.prototype,`menu`,void 0),Ey=N([v(`paint-menu-bar`)],Ey);var Dy=class extends _{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return h``}};Dy=N([v(`paint-ruler`)],Dy);var Oy=class extends _{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
      /*
       * A larger font makes the bar higher (the app's own).
       *
       * Measured in Windows 95 Paint: the fields keep their sizes on a
       * narrow window and what does not fit is cut off at the right. The
       * first field is at least 204 pixels wide and grows with the window
       * once the third field shows whole; the second and the third are 115
       * wide, 2 pixels apart. In pixels of Paint's window (W wide, a frame
       * of 4 pixels on each side): the first field's top line ends at x
       * max(210, W - 258) where the window has a size grip (read at W 275
       * to 700, growing from W 469 on) and at W - 240 maximized, without
       * it (800: 8 to 560, the fields at 564 and 681). Without the frame
       * and the grip, as here, the first field is the bar's width less
       * 238, at least 204.
       *
       * Not measured: a window without the size grip narrower than the
       * screen, as this bar is on a narrow page (the maximized window
       * cannot be).
       */
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        flex-shrink: 0;
        min-height: 23px;
        display: flex;
        padding: 2px 0 0 2px;
        overflow: hidden;
      }

      paint-inset-container {
        margin-left: 2px;
        flex: 1 0 204px;
        overflow: hidden;
        white-space: nowrap;
      }

      paint-inset-container.tool {
        flex: 0 0 115px;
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
    `}render(){return h`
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
    `}};N([y()],Oy.prototype,`helpText`,void 0),N([y()],Oy.prototype,`coordinateText`,void 0),N([y()],Oy.prototype,`areaText`,void 0),Oy=N([v(`paint-status-bar`)],Oy);function ky(e){return{...e,mnemonic:void 0}}var Ay=[ky(Mg),{separator:!0},ky(Ng),ky(Pg),ky(Fg),ky(Ig),ky(Lg),{separator:!0},ky(W_)];function jy(e=document){let t=e.activeElement;for(;t;){if(t.localName===`paint-dialog-text-toolbar`)return!0;t=t.shadowRoot?.activeElement??null}return!1}function My(e,t,n){let r=[],i=0;for(let a of e.split(`
`)){for(let e of Ny(a,t,n))r.push({start:i+e.start,text:e.text});i+=a.length+1}return r}function Ny(e,t,n){let r=[],i=0;for(;i<e.length&&n(e.slice(i))>t;){let a=Fy(e,i,Py(e,i,t,n));r.push({start:i,text:e.slice(i,a)}),i=a}return(i<e.length||r.length===0)&&r.push({start:i,text:e.slice(i)}),r}function Py(e,t,n,r){let i=Iy(e,t);for(let a=Iy(e,i);a<=e.length&&r(e.slice(t,a))<=n;a=Iy(e,a))i=a;return i}function Fy(e,t,n){if(e[n]===` `)return e[n-1]===` `?n:n+1;let r=e.lastIndexOf(` `,n-1)+1;return r>t?r:n}function Iy(e,t){return t+((e.codePointAt(t)??0)>65535?2:1)}function Ly(e,t){let n=0;for(;n+1<e.length&&e[n+1].start<=t;)n++;return{line:n,column:t-e[n].start}}function Ry(e,t,n,{inputType:r,data:i}){let a=r===`insertLineBreak`||r===`insertParagraph`?`
`:i;if(!(r.startsWith(`insert`)&&r!==`insertCompositionText`)||a===null)return;let o=a.split(/\r\n?/).join(`
`);return e.slice(0,t)+o+e.slice(n)}function zy(e,t){return Math.max(1,Math.min(1+Math.round(e),t-3))}function By(e,t){let{line:n}=Ly(e,t.index),r=e[n-1],i=r&&r.start+r.text.length===e[n].start;return t.atLineEnd&&i&&e[n].start===t.index?n-1:n}function Vy(e,t,n){return 1+Math.round(n(e.text.slice(0,t-e.start)))}function Hy(e,t){let{start:n,text:r}=e[t],i=n+r.length;return{index:i,atLineEnd:e[t+1]?.start===i}}function Uy(e,t,n,r){let{start:i,text:a}=e[t];for(let o=i;o<i+a.length;){let i=Ky(e[t],o);if(n<Vy(e[t],i,r))return{index:o};o=i}return Hy(e,t)}function Wy(e){return e===` `||e===`	`}function Gy(e,t){let n=e[t],r=e[t-1];return n===`
`||!Wy(n)&&(Wy(r)||r===`
`)}function Ky({start:e,text:t},n){return n+((t.codePointAt(n-e)??0)>65535?2:1)}function qy(e,t,n){let r=n>0?t:t-2,i=(e.codePointAt(r)??0)>65535?2:1;return Math.max(0,Math.min(e.length,t+n*i))}function Jy(e,t,n,r,i){let a=By(t,n);switch(r){case`left`:return{index:qy(e,n.index,-1)};case`right`:return{index:qy(e,n.index,1)};case`lineStart`:return{index:t[a].start};case`lineEnd`:return Hy(t,a);case`textStart`:return{index:0};case`textEnd`:return{index:e.length};case`wordLeft`:case`wordRight`:return{index:Yy(e,n.index,r===`wordRight`)};default:{let e=a+(r===`down`?1:-1);return e<0||e>=t.length?n:Uy(t,e,Vy(t[a],n.index,i),i)}}}function Yy(e,t,n){let r=t;do r+=n?1:-1;while(r>0&&r<e.length&&!Gy(e,r));return Math.max(0,Math.min(e.length,r))}function Xy(e,t,n,r,i){let a=Math.max(0,Math.min(e.length-1,Math.floor(n/r))),{start:o,text:s}=e[a],c=o,l=1/0;for(let n=o;n<=o+s.length;n=Ky(e[a],n)){let r=Math.abs(Vy(e[a],n,i)-t);r<l&&(c=n,l=r)}return c===o+s.length?Hy(e,a):{index:c}}function Zy(e,t,n){let{start:r,text:i}=e;for(let a=r;a<r+i.length;){let r=Ky(e,a);if(t<Vy(e,r,n))return a;a=r}return r+i.length}function Qy(e,t,n,r,i,a){let o=Math.max(0,Math.min(t.length-1,Math.floor(r/i))),s=Zy(t[o],n,a),c=t=>t>=0&&t<e.length&&!Wy(e[t])&&e[t]!==`
`,l=Math.min(s,e.length);if(!c(l))for(;l>t[o].start&&Wy(e[l-1]);)l--;for(;l>0&&c(l-1);)l--;let u=l;for(;c(u);)u++;for(;u<e.length&&Wy(e[u]);)u++;return{start:l,end:u}}function $y(e,t,n,r){let i=[];return e.forEach((e,a)=>{let o=Math.max(t,e.start),s=Math.min(n,e.start+e.text.length);s>o&&i.push({line:a,left:Vy(e,o,r),right:Vy(e,s,r)})}),i}var e2={isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},t2={click:e2,released:{isLost:!0,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},blocked:{isLost:!0,blocksTextCommands:!0,showsCaret:!1,keepsShortcuts:!1},sizeMessage:{isLost:!0,blocksTextCommands:!0,showsCaret:!0,keepsShortcuts:!0},fontsWindow:{isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1}};function n2(e){return t2[e]}var r2={ArrowLeft:[`left`,`wordLeft`],ArrowRight:[`right`,`wordRight`],ArrowUp:[`up`,void 0],ArrowDown:[`down`,void 0],Home:[`lineStart`,`textStart`],End:[`lineEnd`,`textEnd`]},i2={z:`undo`,x:`cut`,c:`copy`,v:`paste`,l:`selectAll`};function a2({key:e,code:t,ctrlKey:n,metaKey:r,shiftKey:i,altKey:a}){let o=n||r;if(a)return e===`Backspace`?{type:`undo`}:e===`Enter`||e===`Tab`?{type:`ignore`}:void 0;if(e in r2)return o2(r2[e][+!!o],i);if(o)return s2(e,i);if(i&&e===`Delete`)return{type:`cut`};if(i&&e===`Insert`)return{type:`paste`};switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Tab`:return{type:`insert`,text:`	`};case`Backspace`:case`Delete`:return{type:`native`};case`Insert`:case`PageUp`:case`PageDown`:return{type:`ignore`}}return t===`NumpadAdd`||t===`NumpadSubtract`?{type:`ignore`}:void 0}function o2(e,t){return e?{type:`move`,move:e,extend:t}:{type:`ignore`}}function s2(e,t){switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Delete`:return{type:`deleteToLineEnd`};case`Insert`:return{type:`copy`};case`Backspace`:return{type:`ignore`}}let n=t?void 0:i2[e.toLowerCase()];return n?{type:n}:void 0}function c2({key:e,ctrlKey:t,metaKey:n,shiftKey:r},i){return i?n&&e.toLowerCase()===`v`:t&&e.toLowerCase()===`v`||r&&e===`Insert`}function l2(e,t,n){let r=0,i=Math.min(e.length,t.length);for(;r<i&&r<n&&e[r]===t[r];)r++;let a=0;for(;a<i-r&&e[e.length-1-a]===t[t.length-1-a];)a++;return{start:r,removed:e.slice(r,e.length-a),inserted:t.slice(r,t.length-a)}}function u2(e,t){let n=!t.inserted;if(e?.canJoin&&!e.inserted&&n){if(t.start+t.removed.length===e.start)return{...t,removed:t.removed+e.removed,canJoin:!0};if(t.start===e.start)return{...t,removed:e.removed+t.removed,canJoin:!0}}return{...t,canJoin:!0}}function d2(e,{start:t,removed:n,inserted:r}){return{text:e.slice(0,t)+n+e.slice(t+r.length),selectionStart:t,selectionEnd:t+n.length,undo:{start:t,removed:r,inserted:n,canJoin:!1}}}var f2=530,p2=`#000080`,m2=`#ffffff`,h2=class extends _{constructor(...e){super(...e),this.editingActive=!1,this.drawingContext=M,this.hasRoom=!0,this.keys=e2,this.focusInListener=()=>this.updateCaret(),this.focusOutListener=()=>{requestAnimationFrame(()=>this.updateCaret())}}static get styles(){return o`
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
        ${Ov}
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
        animation: blink ${f2*2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;sp(this,this),this.togglePageListeners(!0),t.addEventListener(`beforeinput`,e=>{e.inputType===`historyUndo`&&this.undo(),e.inputType.startsWith(`history`)&&(e.preventDefault(),e.stopImmediatePropagation())}),t.addEventListener(`beforeinput`,e=>this.keepTextBefore(e)),t.addEventListener(`compositionstart`,()=>{this.textBeforeComposition=this.getTextNow()}),t.addEventListener(`compositionend`,()=>{this.settleText(this.textBeforeComposition),this.textBeforeComposition=void 0,this.drawPreview(),this.updateCaret()});for(let e of[`dragstart`,`drop`])t.addEventListener(e,e=>e.preventDefault());t.addEventListener(`input`,e=>{this.growTextBox(e),requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()}),t.addEventListener(`keydown`,e=>{this.onKeyDown(e);let{element:t}=this.drawingContext,n=e.key===`Enter`&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.metaKey;t?.holdsTextBox&&n?(e.preventDefault(),t.releaseTextBox?.()):e.key===`Escape`&&this.mayDiscardOnEscape()&&this.discardTextBox()}),this.listenToPointer(t);for(let e of[`input`,`selectionchange`,`keyup`,`pointerup`])t.addEventListener(e,()=>this.updateCaret());t.addEventListener(`selectionchange`,()=>{this.drawingContext.text.active&&this.drawPreview()}),t.addEventListener(`focus`,()=>this.updateCaret()),t.addEventListener(`blur`,e=>{this.keepKeys(e),this.updateCaret()})}mayDiscardOnEscape(){let{element:e}=this.drawingContext,t=jl(this.drawingContext);return!E(this)&&(!t||!!e?.endedTextBoxDrag)}keepKeys({relatedTarget:e}){e||this.takeKeysBack()}takeKeysBack(){let e=w(this)&&!E(this)&&!this.keys.isLost;this.drawingContext.text.active&&e&&this.textarea?.focus({preventScroll:!0})}togglePageListeners(e){let t=e?document.addEventListener.bind(document):document.removeEventListener.bind(document);t(`focusin`,this.focusInListener),t(`focusout`,this.focusOutListener)}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.togglePageListeners(!0),this.stopFollowingActivity=Pn(()=>{w(this)&&S(C())!==S(this)&&this.takeKeysBack()})}disconnectedCallback(){super.disconnectedCallback(),this.togglePageListeners(!1),this.stopFollowingActivity?.()}getTextNow(){let{textarea:e}=this;if(!e)return;let{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i}=e;return{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i,lines:this.countLines()}}keepTextBefore(e){if(E(this)||this.drawingContext.element?.holdsTextBox){e.preventDefault();return}let t=this.getTextNow(),n=t?Ry(t.value,t.selectionStart,t.selectionEnd,e):void 0;t!==void 0&&n!==void 0&&this.getGrownHeight(t.lines,this.countLines(n))===void 0&&e.cancelable?e.preventDefault():this.textBefore=t}growTextBox({isComposing:e}){let t=this.textTaken&&{...this.textTaken,lines:this.countLines(this.textTaken.value)},n=this.textBefore??t;this.textBefore=void 0,e||this.settleText(n)}getGrownHeight(e,t){let{canvas:n,text:r}=this.drawingContext,i=sl(r);if(!n||!i)return i?.height??0;let{pitch:a}=this.getFont(),o=nl(n,fi(this.drawingContext));return this.hasRoom?rl(i,e,t,a,o):dl(i,a,o)}measureRoom(){let{previewContext:e,text:t}=this.drawingContext,n=sl(t);!e||!n?this.hasRoom=!0:(this.hasRoom=ll(n,Ol(e,t),this.getFont().pitch,t.reach),this.measuredSize={width:n.width,height:n.height})}measureRoomAgain(){let{previewContext:e,text:t}=this.drawingContext,n=sl(t),r=this.measuredSize,i=!!n&&!!r&&(n.width!==r.width||n.height!==r.height);!this.hasRoom&&i&&e&&(this.measureRoom(),this.hasRoom&&this.textarea&&(this.textarea.value=``,this.forgetText()))}forgetText(){this.textTaken={value:``,selectionStart:0,selectionEnd:0,selectionDirection:`none`,lines:0},this.textUndo=void 0,this.caretAtLineEnd=void 0}settleText(e){let{textarea:t}=this,{element:n,text:r}=this.drawingContext;if(!e||!t||!sl(r))return;let i=E(this)||n?.holdsTextBox?void 0:this.getGrownHeight(e.lines,this.countLines());i===void 0?(t.value=e.value,t.setSelectionRange(e.selectionStart,e.selectionEnd,e.selectionDirection)):(this.keepUndo(e),i>(r.height??0)&&(this.textUndo=void 0),this.textTaken=this.getTextNow(),i!==r.height&&(r.height=i,k(n)))}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;this.editingActive&&!n.active&&this.commitTextBox(),this.style.display=n.active?`block`:`none`,!this.editingActive&&n.active?(this.forgetText(),this.giveKeysBack(),this.measureRoom()):n.active&&this.measureRoomAgain(),this.editingActive=n.active;let r=!jy()&&!this.keys.isLost;return e&&t&&n.active&&r&&(this.textarea?.focus({preventScroll:!0}),this.textarea?.scroll(0,0)),h`<textarea style="${T(this.getTextAreaStyle())}"></textarea>
      <div class="caret" hidden></div>
      <paint-context-menu
        label="Text"
        .entries="${Ay}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>`}updated(e){super.updated(e),this.drawingContext.text.active&&this.drawPreview(),this.updateCaret()}updateCaret(){let{caret:e,textarea:t}=this,{previewContext:n}=this.drawingContext;if(!e||!t||!n)return;let r=this.shadowRoot?.activeElement===t;if(e.hidden=!this.drawingContext.text.active||!this.hasRoom||this.isTooNarrowForCaret()||!r&&!this.keys.showsCaret,e.hidden)return;let i=this.getLines(),a=this.getCaret(),o=By(i,a),s=a.index-i[o].start,{font:c,pitch:l}=this.getFont();n.font=c;let{width:u}=n.measureText(i[o].text.slice(0,s)),{x:d=0,y:f=0,width:p=0}=this.drawingContext.text,ee=d+zy(u,p);e.style.transform=`translate(${ee}px, ${f+o*l}px)`,e.style.height=`${l}px`;for(let t of e.getAnimations())t.currentTime=0}isTooNarrowForCaret(){let{previewContext:e,text:t}=this.drawingContext;return!!e&&cl(t.width??0,Ol(e,t))}getFont(){let{previewContext:e,text:t}=this.drawingContext;if(e)return El(e,t);let n=Cl(t.size);return{font:``,pixels:n,pitch:n,baseline:n}}countLines(e=this.textarea?.value??``){return e?this.getLines(e).length:0}getLines(e=this.textarea?.value??``){let{previewContext:t,text:n}=this.drawingContext;return t?(t.font=this.getFont().font,My(e,(n.width??0)-2,e=>t.measureText(e).width)):My(e,1/0,()=>0)}getTextAreaStyle(){let{width:e,height:t,x:n,y:r,font:i,bold:a,italic:o,underline:s}=this.drawingContext.text,{pixels:c,pitch:l}=this.getFont();return{width:`${e}px`,height:`${t}px`,transform:`translate(${n}px, ${r}px)`,"font-family":bl(i),"font-size":`${c}px`,"font-weight":a?`bold`:`normal`,"font-style":o?`italic`:`normal`,"text-decoration":s?`underline`:`none`,"line-height":`${l}px`}}drawPreview(){this.drawingContext.previewContext&&(A(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext),this.drawSelection(this.drawingContext.previewContext))}commitTextBox(){this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context&&(this.editingActive=!1,A(this.drawingContext.previewContext),this.textarea.value!==``&&this.drawTextBox(this.drawingContext.context),this.textarea.value=``,this.endTextBox(),this.drawingContext.history?.commitIfChanged())}discardTextBox(){let{previewContext:e,text:t}=this.drawingContext;this.editingActive&&this.textarea&&(this.editingActive=!1,t.active=!1,qc(this.drawingContext),A(e),this.textarea.value=``,this.endTextBox(),k(this.drawingContext.element))}endTextBox(){Qa(this.drawingContext.element),this.updateCaret()}drawTextBox(e){let{x:t=0,y:n=0,width:r=0,height:i=0}=this.drawingContext.text;if(this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t,n,r,i)),!this.hasRoom)return;let a=La(this.drawingContext.colors.primary,1,this.drawingContext);if(!this.drawingContext.blackAndWhite){this.drawLetters(e,t,n,a);return}let o=document.createElement(`canvas`);o.width=r,o.height=i;let s=o.getContext(`2d`),c=za(a);if(!s||!c||r<=0||i<=0)return;this.drawLetters(s,0,0,a);let l=e.getImageData(t,n,r,i);qa(s.getImageData(0,0,r,i).data,l.data,c),e.putImageData(l,t,n)}drawLetters(e,t,n,r){let{width:i=0,height:a=0}=this.drawingContext.text,o=this.getLines(),{font:s,pitch:c,baseline:l}=El(e,this.drawingContext.text);e.save(),e.beginPath(),e.rect(t,n,i,a),e.clip(),e.font=s,e.fillStyle=r,o.forEach(({text:r},i)=>{let a=e.measureText(r).width,o=n+i*c+l;e.fillText(r,t+1,o),this.drawingContext.text.underline&&e.fillRect(t+1,o+1,a,1)}),e.restore()}getCaret(){let{textarea:e}=this;if(!e)return{index:0};let{selectionStart:t,selectionEnd:n,selectionDirection:r}=e,i=r===`backward`?t:n;return{index:i,atLineEnd:this.caretAtLineEnd===i}}getAnchor(){let{textarea:e}=this;return e?e.selectionDirection===`backward`?e.selectionEnd:e.selectionStart:0}select(e,t){let{textarea:n}=this;if(!n)return;this.takeKeys(),this.caretAtLineEnd=t.atLineEnd?t.index:void 0;let r=t.index<e;n.setSelectionRange(Math.min(e,t.index),Math.max(e,t.index),r?`backward`:`forward`),this.drawPreview(),this.updateCaret()}getMeasure(){let{previewContext:e}=this.drawingContext;if(!e)return()=>0;let{font:t}=this.getFont();return n=>(e.font=t,e.measureText(n).width)}onKeyDown(e){let t=E(this)||e.isComposing?void 0:a2(e);t&&(e.stopPropagation(),this.drawingContext.element?.holdsTextBox?e.preventDefault():t.type===`native`||t.type===`paste`&&c2(e,_2())||(e.preventDefault(),this.runCommand(t)))}async runCommand(e){let{textarea:t}=this;if(t)switch(e.type){case`move`:{let n=Jy(t.value,this.getLines(),this.getCaret(),e.move,this.getMeasure());this.select(e.extend?this.getAnchor():n.index,n);return}case`insert`:this.changeText(t.selectionStart,t.selectionEnd,e.text);return;case`deleteToLineEnd`:this.deleteToLineEnd();return;case`undo`:this.undo();return;case`cut`:await this.cut();return;case`copy`:await this.copy();return;case`paste`:await this.paste();return;case`selectAll`:this.selectAll();return}}deleteToLineEnd(){let e=this.getLines(),t=this.getCaret(),{start:n,text:r}=e[By(e,t)];t.index<n+r.length&&this.changeText(t.index,n+r.length,``)}changeText(e,t,n,r=[e+n.length,e+n.length],i=!0){let{textarea:a}=this,o=this.getTextNow();if(!a||!o||E(this))return!1;let s=o.value.slice(0,e)+n+o.value.slice(t);if(this.getGrownHeight(o.lines,this.countLines(s))===void 0)return!1;let c=this.textUndo;return this.takeKeys(),a.value=s,a.setSelectionRange(...r,`forward`),this.caretAtLineEnd=void 0,this.settleText(o),i||(this.textUndo=c),this.drawPreview(),this.updateCaret(),!0}keepUndo(e){let t=this.textarea?.value;t!==void 0&&t!==e.value&&(this.textUndo=u2(this.textUndo,l2(e.value,t,e.selectionStart)))}releaseKeys(){this.loseKeys(n2(`released`))}loseKeys(e){this.keys=e,jy()&&g2(),this.textarea?.blur(),this.updateCaret()}blockKeys(){this.loseKeys(n2(`blocked`))}selectAllWithoutKeys(){let{textarea:e}=this;this.loseKeys(n2(`sizeMessage`)),e&&this.select(e.value.length,{index:0})}giveKeysBack(){this.keys=n2(`click`)}takeKeysToFontsWindow(){this.drawingContext.text.active&&jy()&&(this.keys=n2(`fontsWindow`)),this.updateCaret()}blocksTextCommands(){return this.keys.blocksTextCommands}takeKeys(){!this.keys.isLost&&!jy()&&this.textarea?.focus({preventScroll:!0})}keepsShortcuts(){return this.keys.keepsShortcuts}hasSelection(){let{textarea:e}=this;return!!e&&e.selectionStart!==e.selectionEnd}undo(){if(this.blocksTextCommands())return;let{textarea:e,textUndo:t}=this;if(!e||!t)return;let{selectionStart:n,selectionEnd:r,undo:i}=d2(e.value,t),{start:a,inserted:o}=t;this.changeText(a,a+o.length,t.removed,[n,r],!1)&&(this.textUndo=i)}getSelectedText(){let{textarea:e}=this;return e?e.value.slice(e.selectionStart,e.selectionEnd):``}async copy(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection())}async writeSelection(){let e=this.getSelectedText();if(!e)return!1;try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}async cut(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection()&&this.clearSelection())}async paste(){if(this.blocksTextCommands())return;let{textarea:e}=this,t=``;try{t=await navigator.clipboard.readText()}catch{}e&&t&&this.changeText(e.selectionStart,e.selectionEnd,t.split(/\r\n?/).join(`
`))}clearSelection(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.hasSelection()&&this.changeText(e.selectionStart,e.selectionEnd,``)}selectAll(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.select(0,{index:e.value.length})}listenToPointer(e){e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),e.addEventListener(`mousedown`,e=>this.onMouseDown(e)),e.addEventListener(`pointermove`,e=>{this.dragAnchor!==void 0&&e.buttons&1&&this.select(this.dragAnchor,this.getCaretAtPointer(e))});for(let t of[`pointerup`,`pointercancel`])e.addEventListener(t,()=>this.dragAnchor=void 0)}getPointInBox({clientX:e,clientY:t}){let{left:n,top:r}=this.textarea?.getBoundingClientRect()??{left:0,top:0};return{x:Math.floor(e-n),y:Math.floor(t-r)}}getCaretAtPointer(e){let{x:t,y:n}=this.getPointInBox(e);return Xy(this.getLines(),t,n,this.getFont().pitch,this.getMeasure())}onPointerDown(e){let{textarea:t}=this;t&&!E(this)&&(e.button===2?(e.preventDefault(),this.keys.isLost||t.focus({preventScroll:!0}),this.menuPosition={x:e.clientX,y:e.clientY}):e.button===0&&t.setPointerCapture(e.pointerId))}onMouseDown(e){let{textarea:t}=this;if(e.preventDefault(),!t||E(this)||e.button!==0)return;if(this.giveKeysBack(),t.focus({preventScroll:!0}),e.detail===2){let{x:n,y:r}=this.getPointInBox(e),{start:i,end:a}=Qy(t.value,this.getLines(),n,r,this.getFont().pitch,this.getMeasure());this.select(i,{index:a});return}let n=this.getCaretAtPointer(e),r=e.shiftKey?this.getAnchor():n.index;this.select(r,n),this.dragAnchor=r}drawSelection(e){let{textarea:t}=this,{x:n=0,y:r=0,width:i=0,height:a=0}=this.drawingContext.text;if(!t||!this.hasRoom||!this.hasSelection())return;let o=this.getLines(),{font:s,pitch:c,baseline:l}=El(e,this.drawingContext.text),u=$y(o,t.selectionStart,t.selectionEnd,this.getMeasure());e.save(),e.beginPath(),e.rect(n,r,i,a),e.clip();for(let{line:t,left:i,right:a}of u){let u=r+t*c;e.save(),e.beginPath(),e.rect(n+i,u,a-i,c),e.clip(),Ks(e,p2),e.fillRect(n+i,u,a-i,c),e.font=s,Ks(e,m2),e.fillText(o[t].text,n+1,u+l),e.restore()}e.restore()}};N([y()],h2.prototype,`drawingContext`,void 0),N([x(`textarea`)],h2.prototype,`textarea`,void 0),N([x(`div.caret`)],h2.prototype,`caret`,void 0),N([b()],h2.prototype,`menuPosition`,void 0),h2=N([v(`paint-text-area`)],h2);function g2(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;e?.blur()}function _2(){return/Mac/.test(navigator.platform)}var v2=class extends _{static get styles(){return o`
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
    `}constructor(){super(),this.addEventListener(`pointerenter`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:this.tool?.helpText??``,bubbles:!0,composed:!0}))),this.addEventListener(`pointerleave`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})))}render(){return h`
      <div class="wrapper">
        <div
          class="tool"
          style="${T({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};N([y()],v2.prototype,`tool`,void 0),v2=N([v(`paint-tool`)],v2);var y2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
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
    `}render(){let{airbrushSize:e}=this.drawingContext;return h`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>h`
            <li
              class="${e===t?`selected`:``}"
              style="${T({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${T({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,k(this)}};N([y({type:Object})],y2.prototype,`drawingContext`,void 0),y2=N([v(`paint-tool-airbrush`)],y2);var b2=class extends _{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return h`<slot></slot>`}};b2=N([v(`paint-tool-bar`)],b2);var x2=1100;function S2(e){return e!==`touch`}var C2=class{constructor(e){this.view=e,this.shown=!1,this.blocked=!1}move(e,t){e===void 0?this.reset():(e!==this.button||!this.shown&&!this.blocked)&&(this.button=e,this.blocked=!1,this.shown?this.view.show(e,t):(this.stopTimer(),this.timer=setTimeout(()=>{this.shown=!0,this.view.show(e,t)},x2),this.view.hearPage(!0)))}press(){let e=this.button;this.reset(),this.button=e,this.blocked=!0}reset(){let e=this.timer!==void 0;this.stopTimer(),this.button=void 0,this.shown&&(this.shown=!1,this.view.hide()),e&&this.view.hearPage(!1)}stopTimer(){this.timer!==void 0&&(clearTimeout(this.timer),this.timer=void 0)}};function w2(e,t,n){let r=Math.round(t.width),i=Math.round(t.height),a=Math.min(e.x,n.right-r),o=e.y+23;return o+i>n.bottom&&(o=e.y-i),{x:Math.floor(Math.max(a,n.left)),y:Math.floor(Math.max(o,n.top))}}var T2=class extends _{constructor(){super(),this.drawingContext=M,this.toolTips=new C2({show:(e,t)=>this.toolTip={text:e.tooltip,hotSpot:t},hide:()=>this.toolTip=void 0,hearPage:e=>this.hearPage(e)}),this.onKeyDown=()=>this.toolTips.press(),this.onResize=()=>this.toolTips.reset(),this.onScroll=e=>{this.isMovedBy(e.target)&&this.toolTips.reset()},this.scrollTargets=[],this.addEventListener(`pointermove`,e=>this.onPointerMove(e)),this.addEventListener(`pointerleave`,()=>this.toolTips.reset()),this.addEventListener(`pointerdown`,()=>this.toolTips.press(),{capture:!0})}static get styles(){return o`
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
    `}render(){return h`
      ${ru.map(e=>h` <paint-tool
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
    `}disconnectedCallback(){super.disconnectedCallback(),this.toolTips.reset()}updated(){let e=this.renderRoot.querySelector(`.tool-tip`);e&&this.toolTip&&this.placeToolTip(e,this.toolTip.hotSpot)}placeToolTip(e,t){let n=(t,n)=>{e.style.left=`${t}px`,e.style.top=`${n}px`};n(0,0);let r=e.getBoundingClientRect();n(100,100);let i=e.getBoundingClientRect(),a=(i.left-r.left)/100||1,o=(i.top-r.top)/100||1,s=w2(t,r,this.getToolTipBounds());n((s.x-r.left)/a,(s.y-r.top)/o)}onPointerMove(e){if(!S2(e.pointerType)||e.buttons!==0)return;let t=e.composedPath().find(e=>e instanceof v2);this.toolTips.move(t?.tool,{x:Math.floor(e.clientX),y:Math.floor(e.clientY)})}isMovedBy(e){if(e instanceof Document)return!0;let t=[this,...this.getShadowRoots().map(e=>e.host)];return e instanceof Element&&t.some(t=>e.contains(t))}hearPage(e){let t=this.ownerDocument.defaultView,n=this.scrollTargets.length>0;if(!t||e===n)return;let r={capture:!0};e&&(this.scrollTargets=[t,...this.getShadowRoots()]);let i=e?`addEventListener`:`removeEventListener`;t[i](`keydown`,this.onKeyDown,r),t[i](`resize`,this.onResize,r);for(let e of this.scrollTargets)e[i](`scroll`,this.onScroll,r);e||(this.scrollTargets=[])}getToolTipBounds(){let e=this.ownerDocument.documentElement,t={left:0,top:0,right:e.clientWidth,bottom:e.clientHeight},n=this.getApp();if(n){let e=n.getBoundingClientRect();t.left=Math.max(t.left,e.left),t.top=Math.max(t.top,e.top),t.right=Math.min(t.right,e.right),t.bottom=Math.min(t.bottom,e.bottom)}return t}getApp(){return this.getShadowRoots().find(e=>e.host.localName===`paint-app`)?.host}getShadowRoots(){let e=[],t=this.getRootNode();for(;t instanceof ShadowRoot;)e.push(t),t=t.host.getRootNode();return e}selectTool(e){(e!==Xl||this.drawingContext.magnifierSize===1)&&(this.drawingContext.text.active=!1,qc(this.drawingContext),iu(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[Gl,Kl].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,k(this))}getToolHtml(e){return Gl===e?h` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[Zl,Ql].includes(e)?h` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[$l,tu,eu,nu].includes(e)?h` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[Vl,Hl,Xl].includes(e)?h` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:Ul===e?h` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:Jl===e?h` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:Yl===e?h` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:Kl===e?h` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};N([y()],T2.prototype,`drawingContext`,void 0),N([y({attribute:!1})],T2.prototype,`tool`,void 0),N([b()],T2.prototype,`toolTip`,void 0),T2=N([v(`paint-tool-box`)],T2);var E2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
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
    `}render(){return h`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>h`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,k(this)}};N([y()],E2.prototype,`drawingContext`,void 0),E2=N([v(`paint-tool-brush`)],E2);var D2=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};N([y()],D2.prototype,`drawingContext`,void 0),D2=N([v(`paint-tool-color-preview`)],D2);var O2=class extends _{constructor(...e){super(...e),this.drawingContext=M}static get styles(){return o`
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
    `}render(){return h`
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
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){this.drawingContext.drawOpaque=e,k(this)}};N([y()],O2.prototype,`drawingContext`,void 0),O2=N([v(`paint-tool-draw-opaque`)],O2);var k2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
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
    `}render(){return h`
      <ul>
        ${this.eraserSizes.map(e=>h`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${T(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,k(this)}};N([y()],k2.prototype,`drawingContext`,void 0),k2=N([v(`paint-tool-eraser-size`)],k2);var A2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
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
    `}render(){return h`
      <ul>
        ${this.fillStyles.map(e=>h`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,k(this)}};N([y()],A2.prototype,`drawingContext`,void 0),A2=N([v(`paint-tool-fill-style`)],A2);var j2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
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
    `}render(){return h`
      <ul>
        ${this.lineWidths.map(e=>h` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${T({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,k(this)}};N([y()],j2.prototype,`drawingContext`,void 0),j2=N([v(`paint-tool-line-width`)],j2);var M2=class extends _{constructor(...e){super(...e),this.drawingContext=M,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return h` <ul>
      ${this.selections.map(e=>h`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){Il(this.drawingContext,e),this.drawingContext.tool=this.drawingContext.previousEditingTool,k(this)}};N([y()],M2.prototype,`drawingContext`,void 0),M2=N([v(`paint-tool-magnifier-size`)],M2),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),document.fonts.forEach(e=>{e.load().catch(()=>void 0)}),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));var N2=`paint-share-target`,P2=`/share-target`,F2=`image`,I2={"image/png":[`.png`],"image/x-png":[],"image/apng":[`.apng`],"image/jpeg":[`.jpg`,`.jpeg`,`.jfif`],"image/jpg":[],"image/pjpeg":[],"image/bmp":[`.bmp`,`.dib`],"image/x-bmp":[],"image/x-ms-bmp":[],"image/gif":[`.gif`],"image/webp":[`.webp`],"image/avif":[`.avif`],"image/x-icon":[`.ico`],"image/vnd.microsoft.icon":[],"image/ico":[],"image/icon":[]},L2=new Set([``,`application/octet-stream`]);function R2(e){let t=e.type.split(`;`)[0].trim().toLowerCase();if(!L2.has(t))return Object.keys(I2).includes(t);let n=e.name.lastIndexOf(`.`),r=n<0?``:e.name.slice(n).toLowerCase();return Object.values(I2).some(e=>e.includes(r))}function z2(e){return e.name===``?new File([e],au,{type:e.type}):e}function B2(e){return e.getAll(F2).find(e=>typeof e!=`string`&&R2(e))}async function V2(e){let t=await e.match(P2,{cacheName:N2});if(await e.delete(N2),t)try{let e=B2(await t.formData());return e&&z2(e)}catch{return}}function H2(e,t,n){let{location:r,history:i,caches:a}=t;if(r.hash!==`#share-target`||!a)return;i.replaceState(i.state,``,r.pathname+r.search);let o=V2(a).catch(()=>void 0);e.addEventListener(`canvas-ready`,async()=>{let t=await o;t&&e.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e=>n(t,e).catch(()=>void 0)}))},{once:!0})}var U2=document.querySelector(`paint-app`);U2&&H2(U2,{location,history,caches:`caches`in window?caches:void 0},(e,t)=>rg(e,void 0,t));