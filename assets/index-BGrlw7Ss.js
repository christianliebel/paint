(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce(((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1]),e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet));else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,ee=globalThis,te=ee.trustedTypes,ne=te?te.emptyScript:``,re=ee.reactiveElementPolyfillSupport,ie=(e,t)=>e,ae={toAttribute(e,t){switch(t){case Boolean:e=e?ne:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),ee.litPropertyMetadata??=new WeakMap;var ce=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(ie(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ie(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach((e=>e(this)))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach((e=>e.hostConnected?.()))}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach((e=>e.hostDisconnected?.()))}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ae:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ae:e.converter;this._$Em=r,this[r]=i.fromAttribute(t,e.type)??this._$Ej?.get(r)??null,this._$Em=null}}requestUpdate(e,t,n){if(e!==void 0){let r=this.constructor,i=this[e];if(n??=r.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach((e=>e.hostUpdate?.())),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach((e=>e.hostUpdated?.())),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach((e=>this._$ET(e,this[e]))),this._$EM()}updated(e){}firstUpdated(e){}};ce.elementStyles=[],ce.shadowRootOptions={mode:`open`},ce[ie(`elementProperties`)]=new Map,ce[ie(`finalized`)]=new Map,re?.({ReactiveElement:ce}),(ee.reactiveElementVersions??=[]).push(`2.1.0`);var le=globalThis,ue=le.trustedTypes,de=ue?ue.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,fe=`$lit$`,h=`lit$${Math.random().toFixed(9).slice(2)}$`,pe=`?`+h,me=`<${pe}>`,he=document,ge=()=>he.createComment(``),_e=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ve=Array.isArray,ye=e=>ve(e)||typeof e?.[Symbol.iterator]==`function`,be=`[ 	
\f\r]`,xe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Se=/-->/g,Ce=/>/g,we=RegExp(`>|${be}(?:([^\\s"'>=/]+)(${be}*=${be}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Te=/'/g,Ee=/"/g,De=/^(?:script|style|textarea|title)$/i,g=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),Oe=Symbol.for(`lit-noChange`),_=Symbol.for(`lit-nothing`),ke=new WeakMap,Ae=he.createTreeWalker(he,129);function je(e,t){if(!ve(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return de===void 0?t:de.createHTML(t)}var Me=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=xe;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===xe?c[1]===`!--`?o=Se:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=we):(De.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=we):o=Ce:o===we?c[0]===`>`?(o=i??xe,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?we:c[3]===`"`?Ee:Te):o===Ee||o===Te?o=we:o===Se||o===Ce?o=xe:(o=we,i=void 0);let d=o===we&&e[t+1].startsWith(`/>`)?` `:``;a+=o===xe?n+me:l>=0?(r.push(s),n.slice(0,l)+fe+n.slice(l)+h+d):n+h+(l===-2?t:d)}return[je(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Ne=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Me(t,n);if(this.el=e.createElement(l,r),Ae.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Ae.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(fe)){let t=u[o++],n=i.getAttribute(e).split(h),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Re:r[1]===`?`?ze:r[1]===`@`?Be:Le}),i.removeAttribute(e)}else e.startsWith(h)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(De.test(i.tagName)){let e=i.textContent.split(h),t=e.length-1;if(t>0){i.textContent=ue?ue.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],ge()),Ae.nextNode(),c.push({type:2,index:++a});i.append(e[t],ge())}}}else if(i.nodeType===8){if(i.data===pe)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(h,e+1))!==-1;)c.push({type:7,index:a}),e+=h.length-1}}a++}}static createElement(e,t){let n=he.createElement(`template`);return n.innerHTML=e,n}};function Pe(e,t,n=e,r){if(t===Oe)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=_e(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=Pe(e,i._$AS(e,t.values),i,r)),t}var Fe=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??he).importNode(t,!0);Ae.currentNode=r;let i=Ae.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Ie(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ve(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Ae.nextNode(),a++)}return Ae.currentNode=he,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Ie=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=_,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Pe(this,e,t),_e(e)?e===_||e==null||e===``?(this._$AH!==_&&this._$AR(),this._$AH=_):e!==this._$AH&&e!==Oe&&this._(e):e._$litType$===void 0?e.nodeType===void 0?ye(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==_&&_e(this._$AH)?this._$AA.nextSibling.data=e:this.T(he.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Ne.createElement(je(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Fe(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new Ne(e)),t}k(t){ve(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(ge()),this.O(ge()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e&&e!==this._$AB;){let t=e.nextSibling;e.remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Le=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=_,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=_}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=Pe(this,e,t,0),a=!_e(e)||e!==this._$AH&&e!==Oe,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=Pe(this,r[n+o],t,o),s===Oe&&(s=this._$AH[o]),a||=!_e(s)||s!==this._$AH[o],s===_?e=_:e!==_&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===_?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Re=class extends Le{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===_?void 0:e}},ze=class extends Le{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==_)}},Be=class extends Le{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=Pe(this,e,t,0)??_)===Oe)return;let n=this._$AH,r=e===_&&n!==_||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==_&&(n===_||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ve=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){Pe(this,e)}},He={M:fe,P:h,A:pe,C:1,L:Me,R:Fe,D:ye,V:Pe,I:Ie,H:Le,N:ze,U:Be,B:Re,F:Ve};(0,le.litHtmlPolyfillSupport)?.(Ne,Ie),(le.litHtmlVersions??=[]).push(`3.3.0`);var Ue=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Ie(t.insertBefore(ge(),e),e,void 0,n??{})}return i._$AI(e),i},We=globalThis,v=class extends ce{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ue(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Oe}};v._$litElement$=!0,v.finalized=!0,We.litElementHydrateSupport?.({LitElement:v}),(0,We.litElementPolyfillSupport)?.({LitElement:v}),(We.litElementVersions??=[]).push(`4.2.0`);var y=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer((()=>{customElements.define(e,t)}))},Ge={attribute:!0,type:String,converter:ae,reflect:!1,hasChanged:oe},Ke=(e=Ge,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e)}}throw Error(`Unsupported decorator location: `+r)};function b(e){return(t,n)=>typeof n==`object`?Ke(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function x(e){return b({...e,state:!0,attribute:!1})}var qe=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function S(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return qe(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return qe(n,r,{get(){return a(this)}})}}var Je;function Ye(e){return(t,n)=>qe(t,n,{get(){return(this.renderRoot??(Je??=document.createDocumentFragment())).querySelectorAll(e)}})}function C(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Xe=class extends v{static get styles(){return o`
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
    `}async firstUpdated(e){if(super.firstUpdated(e),`storage`in navigator){let{usage:e,quota:t}=await navigator.storage.estimate();this.totalFreeMemory=t,this.freeMemoryPercentage=100-(e??1)/(t??1)*100}}render(){return g`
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
    `}getFreeMemoryInKB(){if(this.totalFreeMemory===void 0)return`???`;let e=Math.round(this.totalFreeMemory/1024);return Intl.NumberFormat(`en-US`).format(e)}getFreeMemoryPercentage(){return this.freeMemoryPercentage===void 0?`???`:Math.round(this.freeMemoryPercentage)}onOK(){this.dispatchEvent(new CustomEvent(`close`))}};C([b({attribute:!1})],Xe.prototype,`totalFreeMemory`,void 0),C([b({attribute:!1})],Xe.prototype,`freeMemoryPercentage`,void 0),Xe=C([y(`paint-dialog-about`)],Xe);var Ze=0;function w(){return Ze>0}function Qe(e,t={}){return new Promise(n=>{let r=document.querySelector(`paint-app`)?.shadowRoot,i=document.createElement(e);Ze++,Object.entries(t).forEach(([e,t])=>i[e]=t),i.addEventListener(`close`,e=>{Ze--,r?.removeChild(i),n(e.detail)}),r?.appendChild(i)})}function $e(e,t=null,n=``,r=`ok`){return Qe(`paint-dialog-message-box`,{prompt:e,icon:t,title:n,layout:r})}var et=16384,tt=67108864;function nt(e,t){return Number.isInteger(e)&&Number.isInteger(t)&&e>0&&t>0&&e<=16384&&t<=16384&&e*t<=67108864}async function rt(){await $e(`There is not enough memory or resources to complete operation.
Close some programs, and then try again.`,`error`,`Paint`)}var it=`paint.canvasSize`;function at(e,t=T()){try{let e=JSON.parse(t?.getItem(`paint.canvasSize`)??``);if(ct(e)&&nt(e.width,e.height))return{width:e.width,height:e.height}}catch{}return e}function ot(e=T()){let{width:t,height:n}=globalThis.screen;return at({width:t,height:n},e)}function st({width:e,height:t},n=T()){try{n?.setItem(it,JSON.stringify({width:e,height:t}))}catch{}}function T(){try{return globalThis.localStorage??null}catch{return null}}function ct(e){return typeof e==`object`&&!!e&&`width`in e&&`height`in e&&typeof e.width==`number`&&typeof e.height==`number`}var lt={inches:{width:9600,height:9600},cm:{width:3790,height:3800},pels:{width:100,height:100}};function ut(e,t,n){if(t===`pels`)return`${e}`;let r=lt[t][n],i=Math.trunc((e*2e4+r)/(2*r)),a=Math.trunc(i/100),o=i%100;return o===0?`${a}`:`${a}.${o}`}function dt(e,t,n){let r=e.indexOf(`.`),i=r<0?0:ft(e.slice(r+1,r+3)),a=ft(e)*100+i;return Math.trunc(a*lt[t][n]/1e4)}function ft(e){let t=/^[ \t\n\v\f\r]*([+-]?)(\d*)/.exec(e),n=t?.[2]??``,r=Number(n||`0`);return t?.[1]===`-`?-r:r}function pt(e,t){return{unit:t,size:e,width:ut(e.width,t,`width`),height:ut(e.height,t,`height`),edited:!1}}function mt(e,t){return{...pt(t,e.unit),edited:e.edited}}function ht(e,t,n){return{...e,[t]:n,edited:!0}}function gt(e){return e.edited?{width:dt(e.width,e.unit,`width`),height:dt(e.height,e.unit,`height`)}:e.size}function _t(e,t){return t===e.unit?e:pt(gt(e),t)}function vt(e){return[`width`,`height`].find(t=>e[t].length>5)}function yt(e){return e.edited?2:1}function bt(e){return{...e,edited:!1}}var xt=`paint.attributesUnit`;function St(e=T()){try{let t=e?.getItem(xt);if(t===`inches`||t===`cm`||t===`pels`)return t}catch{}return`pels`}function Ct(e,t=T()){try{t?.setItem(xt,e)}catch{}}function wt(e){return e.some(({tagName:e,disabled:t})=>e===`PAINT-BUTTON`||e===`INPUT`&&!t)}function Tt(e){wt(e.composedPath())||e.preventDefault()}function Et(e,t){e.updateComplete.then(()=>requestAnimationFrame(()=>e.shadowRoot?.querySelector(t)?.focus()))}function Dt(e,t,n){return e.find(e=>{let{x:r,y:i,width:a,height:o}=n(e);return t.x>=r&&t.x<r+a&&t.y>=i&&t.y<i+o})}function Ot(e,t,n){let r=e.indexOf(t),i=n>0?-1:e.length;return e[((r<0?i:r)+n+e.length)%e.length]}function kt(e){return e.tagName!==`INPUT`||!e.disabled&&(e.type!==`radio`||!!e.checked)}function At(e,t){let n=Ot([...e?.querySelectorAll(`input, paint-button`)??[]].filter(kt),e?.activeElement,t);n?.focus(),n?.tagName===`INPUT`&&n.type===`text`&&n.select()}function jt(e,t,{ok:n,cancel:r}){return e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),r(),!0):e.key===`Enter`?(e.composedPath()[0]?.tagName!==`PAINT-BUTTON`&&(e.preventDefault(),n()),!0):e.key===`Tab`&&(e.preventDefault(),At(t,e.shiftKey?-1:1),!0)}function Mt(e){return{circleLeft:1,circleTop:1,textLeft:18,textTop:Math.ceil((e-13)/2),focusLeft:17}}var Nt={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};function Pt(e,t,n){let r=Nt[e];return r===-1&&t===0||r===1&&t===n-1}function Ft(e){return Math.ceil(e)+2}function It(e,t){let n=t?e.indexOf(t):-1;return g`${e.substring(0,n)}<span class="mnemonic"
      >${t}</span
    >${e.substring(n+1)}`}var Lt=e=>e??_,{I:Rt}=He,zt=e=>e.strings===void 0,Bt={},Vt=(e,t=Bt)=>e._$AH=t,Ht={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ut=e=>(...t)=>({_$litDirective$:e,values:t}),Wt=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},Gt=(e,t)=>{let n=e._$AN;if(n===void 0)return!1;for(let e of n)e._$AO?.(t,!1),Gt(e,t);return!0},Kt=e=>{let t,n;do{if((t=e._$AM)===void 0)break;n=t._$AN,n.delete(e),e=t}while(n?.size===0)},qt=e=>{for(let t;t=e._$AM;e=t){let n=t._$AN;if(n===void 0)t._$AN=n=new Set;else if(n.has(e))break;n.add(e),Xt(t)}};function Jt(e){this._$AN===void 0?this._$AM=e:(Kt(this),this._$AM=e,qt(this))}function Yt(e,t=!1,n=0){let r=this._$AH,i=this._$AN;if(i!==void 0&&i.size!==0){if(t){if(Array.isArray(r))for(let e=n;e<r.length;e++)Gt(r[e],!1),Kt(r[e]);else r!=null&&(Gt(r,!1),Kt(r))}else Gt(this,e)}}var Xt=e=>{e.type==Ht.CHILD&&(e._$AP??=Yt,e._$AQ??=Jt)},Zt=class extends Wt{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,n){super._$AT(e,t,n),qt(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(Gt(this,e),Kt(this))}setValue(e){if(zt(this._$Ct))this._$Ct._$AI(e,this);else{let t=[...this._$Ct._$AH];t[this._$Ci]=e,this._$Ct._$AI(t,this,0)}}disconnected(){}reconnected(){}},Qt=new WeakMap,$t=Ut(class extends Zt{render(e){return _}update(e,[t]){let n=t!==this.G;return n&&this.G!==void 0&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),_}rt(e){if(this.isConnected||(e=void 0),typeof this.G==`function`){let t=this.ht??globalThis,n=Qt.get(t);n===void 0&&(n=new WeakMap,Qt.set(t,n)),n.get(this.G)!==void 0&&this.G.call(this.ht,void 0),n.set(this.G,e),e!==void 0&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return typeof this.G==`function`?Qt.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}});function en(e,t){for(;e.length>0;)e.removeProperty(e.item(0));for(let[n,r]of Object.entries(t))r!==void 0&&e.setProperty(n,r)}var E=Ut(class extends Wt{constructor(e){if(super(e),e.type!==Ht.ATTRIBUTE||e.name!==`style`||(e.strings?.length??0)>2)throw Error(`inlineStyle must be the only expression of a style attribute.`)}render(e){return Object.entries(e).filter(([,e])=>e!==void 0).map(([e,t])=>`${e}: ${t};`).join(` `)}update(e,[t]){let n=this.render(t);if(n!==this.previousCssText){this.previousCssText=n;let{style:r}=e.element;en(r,t)}return Oe}});function tn(e,t){let n=e.currentTarget;if(e.key===` `){n.parentElement?.toggleAttribute(`data-space-held`,!0);return}if(t)return;let r=[...n.getRootNode().querySelectorAll(`input[type="radio"]`)].filter(e=>e.name===n.name&&!e.disabled);Pt(e.key,r.indexOf(n),r.length)&&e.preventDefault()}function nn(e){e.currentTarget.parentElement?.removeAttribute(`data-space-held`)}function rn(e){e.button!==0&&e.preventDefault()}function an({name:e,value:t,caption:n,mnemonic:r,checked:i,disabled:a=!1,height:o=16,className:s=``,label:c,goesRound:l=!0,onChange:u}){let d=Mt(o);return g`<label
    class="option-button ${s}"
    style="${E({height:`${o}px`,"--circle-left":`${d.circleLeft}px`,"--circle-top":`${d.circleTop}px`,"--text-left":`${d.textLeft}px`,"--text-top":`${d.textTop}px`,"--focus-left":`${d.focusLeft}px`})}"
    ><input
      type="radio"
      name="${e}"
      value="${t??``}"
      aria-label="${Lt(c)}"
      .checked="${i}"
      ?disabled="${a}"
      @change="${u}"
      @keydown="${e=>tn(e,l)}"
      @keyup="${e=>e.key===` `&&nn(e)}"
      @blur="${nn}"
      @mousedown="${rn}"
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
      ><span class="caption-text" ${$t(on)}
        >${It(n,r)}</span
      ></span
    ></label
  >`}function on(e){if(!e||sn.has(e))return;sn.add(e);let t=new ResizeObserver(()=>{let n=e.parentElement;e.isConnected?n&&(n.style.width=`${Ft(e.getBoundingClientRect().width)}px`):t.disconnect()});t.observe(e)}var sn=new WeakSet,cn=o`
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

  .option-button path.light {
    fill: var(--button-face);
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
`,ln=o`
  fieldset {
    box-sizing: border-box;
    margin: 0;
    padding: 0 0 0 7px;
  }

  fieldset > legend {
    line-height: 15px;
  }
`;function un(){return $e(`Please enter no more than 5 characters.`,`warning`,`Paint`)}var dn=class extends v{constructor(...e){super(...e),this.fields=pt({width:0,height:0},`pels`),this.color=`colors`,this.keepUnit=()=>void 0,this.showsMessage=!1,this.units=[{value:`inches`,label:`Inches`,mnemonic:`I`},{value:`cm`,label:`Cm`,mnemonic:`m`},{value:`pels`,label:`Pels`,mnemonic:`P`}],this.colors=[{value:`black-and-white`,label:`Black and white`,mnemonic:`B`},{value:`colors`,label:`Colors`,mnemonic:`l`}],this.mnemonics={W:()=>this.focusField(`width`),H:()=>this.focusField(`height`),I:()=>void this.chooseUnit(`inches`,!0),M:()=>void this.chooseUnit(`cm`,!0),P:()=>void this.chooseUnit(`pels`,!0),B:()=>this.chooseColor(`black-and-white`),L:()=>this.chooseColor(`colors`),D:()=>this.onDefault()},this.keyDownListener=e=>this.onKeyDown(e)}static get styles(){return o`
      ${cn}
      ${ln}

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

      div.container > form > div.dimensions {
        display: grid;
        grid-template-columns: 44px 45px 47px 50px;
        align-items: center;
      }

      div.container > form > div.dimensions > span {
        padding-left: 2px; /* 9px; */
      }

      div.container > form > div.dimensions > input[type='text'] {
        box-sizing: border-box;
        width: 100%;
        height: 23px;
        outline: none;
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
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0)}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>this.focusField(`width`))}render(){return g` <paint-window
      caption="Attributes"
      help
      close
      @mousedown="${Tt}"
    >
      <div class="container">
        <form>
          <div class="dimensions">
            <span>${It(`Width:`,`W`)}</span>
            ${this.renderField(`width`)}
            <span>${It(`Height:`,`H`)}</span>
            ${this.renderField(`height`)}
          </div>

          <fieldset>
            <legend>Units</legend>
            <div class="options">
              ${this.units.map(({value:e,label:t,mnemonic:n})=>an({name:`unit`,value:e,caption:t,mnemonic:n,className:e,checked:this.fields.unit===e,onChange:()=>void this.chooseUnit(e)}))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Colors</legend>
            <div class="options">
              ${this.colors.map(({value:e,label:t,mnemonic:n})=>an({name:`color`,value:e,caption:t,mnemonic:n,className:e,goesRound:!1,checked:this.color===e,onChange:()=>this.color=e}))}
            </div>
          </fieldset>
        </form>

        <div class="buttons">
          <paint-button @click="${this.onOk}" tabindex="0">OK</paint-button>
          <paint-button @click="${this.onCancel}" tabindex="0"
            >Cancel
          </paint-button>
          <paint-button @click="${this.onDefault}" tabindex="0"
            >${It(`Default`,`D`)}
          </paint-button>
        </div>
      </div>
    </paint-window>`}renderField(e){return g`<input
      type="text"
      name="${e}"
      .value="${this.fields[e]}"
      @input="${t=>this.fields=ht(this.fields,e,t.target.value)}"
    />`}async chooseUnit(e,t=!1){let n=e!==this.fields.unit&&this.fields.edited?vt(this.fields):void 0;if(n&&await this.showTooLongMessage(1),this.fields=_t(this.fields,e),await this.updateComplete,n){let e=this.getField(n);e?.focus(),e?.setSelectionRange(0,0)}else t&&this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus()}async showTooLongMessage(e){this.showsMessage=!0,await un(),e===2&&await un(),this.showsMessage=!1}chooseColor(e){this.color=e,this.shadowRoot?.querySelector(`input[value="${e}"]`)?.focus()}chooseNextUnit(e,t){let n=this.units.findIndex(({value:t})=>t===e),r=this.units[n+t];n>=0&&r&&this.chooseUnit(r.value,!0)}focusField(e){let t=this.getField(e);t?.focus(),t?.select()}getField(e){return this.shadowRoot?.querySelector(`input[name="${e}"]`)}onKeyDown(e){this.showsMessage||jt(e,this.shadowRoot,{ok:()=>void this.onOk(),cancel:()=>this.onCancel()})||this.onOtherKey(e)}onOtherKey(e){let t=e.composedPath()[0],n=Nt[e.key];if(n&&t instanceof HTMLInputElement&&t.name===`unit`)e.preventDefault(),this.chooseNextUnit(t.value,n);else if(e.altKey&&!e.ctrlKey&&!e.metaKey){let t=this.mnemonics[e.code.replace(/^Key/,``)];t&&(e.preventDefault(),t())}}async onOk(){if(this.showsMessage)return;let{fields:e,color:t}=this,n=vt(e);n?(this.keepUnit(e.unit),await this.showTooLongMessage(yt(e)),this.fields=bt(e),await this.updateComplete,this.focusField(n)):this.dispatchEvent(new CustomEvent(`close`,{detail:{...gt(e),unit:e.unit,color:t}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}onDefault(){let{width:e,height:t}=screen;this.fields=mt(this.fields,{width:e,height:t})}};C([x()],dn.prototype,`fields`,void 0),C([x()],dn.prototype,`color`,void 0),dn=C([y(`paint-dialog-attributes`)],dn);var fn=[1,2,4,6,8],pn=class extends v{constructor(...e){super(...e),this.currentMagnifierSize=1,this.selectedMagnifierSize=1}static get styles(){return o`
      ${cn}
      ${ln}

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
    `}firstUpdated(e){super.firstUpdated(e),this.selectedMagnifierSize=this.currentMagnifierSize,Et(this,`input[type="radio"]:checked`)}render(){return g`
      <paint-window caption="Custom Zoom" help close @mousedown="${Tt}">
        <div class="container">
          <form>
            <div class="current-level">
              <span class="label">Current zoom:</span>
              <span>${this.currentMagnifierSize*100}</span>
            </div>
            <fieldset>
              <legend>Zoom to</legend>
              <div class="zoom-levels">
                ${fn.map(e=>an({name:`zoom`,value:e.toString(),caption:`${e*100}%`,mnemonic:e.toString(),className:`zoom-${e}`,goesRound:!1,checked:this.selectedMagnifierSize===e,onChange:()=>this.selectedMagnifierSize=e}))}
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
    `}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:{magnifierSize:this.selectedMagnifierSize}}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};C([b({type:Number,attribute:!1})],pn.prototype,`currentMagnifierSize`,void 0),C([x()],pn.prototype,`selectedMagnifierSize`,void 0),pn=C([y(`paint-dialog-custom-zoom`)],pn);var mn=class extends v{constructor(...e){super(...e),this.modes=[{value:`flip-horizontal`,text:`Flip horizontal`,mnemonic:`F`},{value:`flip-vertical`,text:`Flip vertical`,mnemonic:`v`},{value:`rotate`,text:`Rotate by angle`,mnemonic:`R`}],this.selectedMode=this.modes[0].value,this.degrees=[{value:90,mnemonic:`9`},{value:180,mnemonic:`1`},{value:270,mnemonic:`2`}],this.selectedDegree=this.degrees[0].value}static get styles(){return o`
      ${cn}
      ${ln}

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
    `}firstUpdated(e){super.firstUpdated(e),Et(this,`input`)}render(){return g`
      <paint-window
        caption="Flip and Rotate"
        help
        close
        @mousedown="${Tt}"
      >
        <div class="content">
          <div>
            <fieldset>
              <legend>Flip or rotate</legend>
              <div class="options">
                ${this.modes.map(e=>an({name:`mode`,value:e.value,caption:e.text,mnemonic:e.mnemonic,height:15,className:e.value,goesRound:!1,checked:e.value===this.selectedMode,onChange:()=>this.selectedMode=e.value}))}
                ${this.degrees.map(e=>an({name:`degree`,value:e.value.toString(),caption:`${e.value}°`,mnemonic:e.mnemonic,className:`degree degree-${e.value}`,checked:e.value===this.selectedDegree,disabled:this.selectedMode!==`rotate`,onChange:()=>this.selectedDegree=e.value}))}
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
    `}getFlipRotateParams(){return this.selectedMode===`rotate`?{action:`rotate`,param:this.selectedDegree}:{action:`flip`,param:this.selectedMode===`flip-horizontal`?`horizontal`:`vertical`}}onOk(){this.dispatchEvent(new CustomEvent(`close`,{detail:this.getFlipRotateParams()}))}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};C([x()],mn.prototype,`selectedMode`,void 0),C([x()],mn.prototype,`selectedDegree`,void 0),mn=C([y(`paint-dialog-flip-and-rotate`)],mn);var hn=`paint.showThumbnail`;function gn({magnifierSize:e,view:t}){return t.thumbnail&&e!==1}function _n(e,t,n=T()){e.view.thumbnail=t;try{n?.setItem(hn,JSON.stringify(t))}catch{}}function vn(e=T()){try{return e?.getItem(hn)===`true`}catch{return!1}}function yn(e,t,n=T()){e.magnifierSize===1&&t!==1&&e.view.thumbnail&&_n(e,!1,n)}var bn={toolBox:[`left`,`right`],colorBox:[`bottom`,`top`]};function xn(e){return`${e}Place`}var Sn={toolBox:{docked:!0,side:`left`,offset:0},colorBox:{docked:!0,side:`bottom`,offset:0}};function Cn(e){return bn.toolBox.includes(e)?`toolBox`:`colorBox`}var wn={toolBox:{width:59,height:271},colorBox:{width:257,height:49}},D={left:3,top:19,right:3,bottom:3};function Tn(e){return e===`left`||e===`right`}function En(e,t,n){let r=Tn(e)?{x:0,y:n}:{x:n,y:0};return{x:t.x-1+r.x,y:t.y+1+r.y,...wn[Cn(e)]}}function Dn({x:e,y:t,width:n,height:r}){return{x:e-D.left,y:t-D.top,width:n+D.left+D.right,height:r+D.top+D.bottom}}function On(e,{x:t,y:n}){return e===`toolBox`?t>=1&&t<=56&&n>=1&&n<=271:t>=1&&t<=257&&n>=2&&n<=47}var kn={toolBox:1,colorBox:0};function An({bar:e,docks:t,place:n,pointer:r},i,a){let o={x:i.x-r.x,y:i.y-r.y},s,c,l=bn[e];if(n.docked){let r=En(n.side,t[n.side].corner,n.offset);s={...r,x:r.x+o.x,y:r.y+o.y},c=Dn(s);let i={...r,y:r.y-kn[e]};if(!a&&Rn(s,i))return{box:s,docks:!0,side:n.side};l=l.filter(e=>e!==n.side)}else c={...Dn({x:0,y:0,...wn[e]}),x:n.x+o.x,y:n.y+o.y},s={x:Math.min(c.x+D.left,i.x+1),y:Math.min(c.y+D.top,i.y+1),...wn[e]};let u=l.find(e=>jn(e,s,t[e]));return!a&&u?{box:s,docks:!0,side:u}:{box:c,docks:!1}}function jn(e,t,{corner:n,room:r}){let i=En(e,n,0),a=t.y-i.y<r;if(e===`left`)return t.x<=i.x+2&&a;if(e===`right`)return t.x>=i.x-1&&t.x<=i.x+i.width&&a;if(e===`top`)return t.y<=i.y;let o=i.y+i.height-1;return t.y<=o+3&&t.y+t.height-1>=o+1}function Mn(e,t){if(!t.docks)return{docked:!1,x:t.box.x,y:t.box.y};let{box:n,side:r}=t,i=En(r,e[r].corner,0);return{docked:!0,side:r,offset:Nn(r,Tn(r)?n.y-i.y:n.x-i.x,e[r].room)}}function Nn(e,t,n){let r=wn[Cn(e)],i=Tn(e)?r.height:r.width;return Math.max(0,Math.min(t,n-i))}var Pn={top:4,bottom:18},Fn={left:19,right:7},In=8;function Ln({x:e,y:t,width:n,height:r},i){let a=i.width-1-(n-Fn.right),o=i.height-1-Pn.bottom;return{x:Math.max(In-(n-Fn.left),Math.min(e,a)),y:Math.max(-Pn.top,Math.min(t,o)),width:n,height:r}}function Rn(e,t){return e.x<t.x+t.width&&t.x<e.x+e.width&&e.y<t.y+t.height&&t.y<e.y+e.height}function zn(e,t,n,r){if(t.docked)return{...t,offset:Nn(t.side,t.offset,n)};let{x:i,y:a}=Ln({...Dn({x:0,y:0,...wn[e]}),x:t.x,y:t.y},r);return{docked:!1,x:i,y:a}}var Bn=`paint.bars`,Vn=[`toolBox`,`colorBox`];function Hn(e=T()){let t={};try{let n=JSON.parse(e?.getItem(`paint.bars`)??``);typeof n==`object`&&n&&(t=n)}catch{}let n={toolBox:!0,colorBox:!0,toolBoxPlace:Sn.toolBox,colorBoxPlace:Sn.colorBox};for(let e of Vn){let r=t[e],i=Gn(e,t[xn(e)]);typeof r==`boolean`&&i&&(n[e]=r,n[xn(e)]=i)}return n}function Un({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r},i=T()){try{i?.setItem(Bn,JSON.stringify({toolBox:e,colorBox:t,toolBoxPlace:n,colorBoxPlace:r}))}catch{}}function Wn(e,t,n,r=T()){e.view[t]=n,Un(e.view,r)}function Gn(e,t){if(typeof t!=`object`||!t)return;let{docked:n,side:r,offset:i,x:a,y:o}=t,s=bn[e].find(e=>e===r);if(n===!0&&s&&Kn(i)&&i>=0)return{docked:n,side:s,offset:i};if(n===!1&&Kn(a)&&Kn(o))return{docked:n,x:a,y:o}}function Kn(e){return Number.isInteger(e)}function qn(e){return e.element?.drawingContext??e}var Jn=2,Yn=10,Xn=55;function Zn(e){let t=Math.max(Jn,Math.floor(e/2)),n=[];for(let e=-t;e<=t;e++)for(let r=-t;r<=t;r++)r*r+e*e<=t*t&&n.push({x:r,y:e});return n}var Qn=class{onPointerDown(e,t,n,r){n.context&&(n.context.fillStyle=r.stroke.value),this.currentPosition={x:e,y:t},this.spray(n),this.intervalHandle=setInterval(()=>this.spray(n),Xn)}spray(e){let{airbrushSize:t,context:n}=qn(e);if(this.currentPosition&&n){let{x:e,y:r}=this.currentPosition,i=Zn(t);for(let t=0;t<Yn;t++){let t=i[Math.floor(Math.random()*i.length)];n.fillRect(e+t.x,r+t.y,1,1)}}}onPointerMove(e,t,n){this.intervalHandle!==void 0&&(this.currentPosition={x:e,y:t},this.spray(n))}onPointerUp(){this.intervalHandle!==void 0&&(clearInterval(this.intervalHandle),this.intervalHandle=this.currentPosition=void 0)}onCancel(){return this.onPointerUp(),!1}};function O(e){e?.dispatchEvent(new CustomEvent(`drawing-context-changed`,{detail:{...e.drawingContext},bubbles:!0,composed:!0}))}var $n=class{onPointerDown(e,t,n){this.onPointerMove(e,t,n)}onPointerMove(e,t,n){n.context&&(n.previewColor=this.pickColor(e,t,n.context),O(n.element))}onPointerUp(e,t,n,r){n.context&&(n.previewColor=null,n.colors[r.stroke.key]=this.pickColor(e,t,n.context),n.previousEditingTool&&(n.tool=n.previousEditingTool),O(n.element))}onCancel(e){return e.previewColor!==null&&(e.previewColor=null,O(e.element)),!1}pickColor(e,t,n){let[r,i,a]=n.getImageData(e,t,1,1).data;return`rgb(${r} ${i} ${a})`}},er={primary:`#000000`,secondary:`#FFFFFF`},tr=`#000000.#808080.#800000.#808000.#008000.#008080.#000080.#800080.#808040.#004040.#0080FF.#004080.#4000FF.#804000.#FFFFFF.#C0C0C0.#FF0000.#FFFF00.#00FF00.#00FFFF.#0000FF.#FF00FF.#FFFF80.#00FF80.#80FFFF.#8080FF.#FF0080.#FF8040`.split(`.`);function nr(e){return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)}}var rr=/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;function ir(e){if(e.startsWith(`#`))return nr(e);let t=rr.exec(e);if(!t)throw Error(`Unknown color format.`);return{r:Number(t[1]),g:Number(t[2]),b:Number(t[3])}}var ar=`#000000.#090909.#121212.#1B1B1B.#252525.#2E2E2E.#373737.#3F3F3F.#494949.#525252.#5C5C5C.#656565.#6E6E6E.#777777.#FFFFFF.#FAFAFA.#F2F2F2.#D4D4D4.#C9C9C9.#BFBFBF.#B6B6B6.#9F9F9F.#808080.#ADADAD.#A4A4A4.#9B9B9B.#929292.#898989`.split(`.`),or=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]],sr={16:[`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`,`.###.###`,`##.###.#`],48:[`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`,`..#...#.`,`#...#...`]};function cr(e){return Math.floor((dr(e)+1)/4)}function lr(e,t,n){let r=ur(t),i=ur(n),a=sr[e];return a?a[i][r]===`#`:or[i][r]>=e}function ur(e){return(e%8+8)%8}function dr({r:e,g:t,b:n}){return(30*e+59*t+11*n)/100}function fr(e){return dr(e)>=128}function pr(e){for(let t=0;t<e.length;t+=4){let n=fr({r:e[t],g:e[t+1],b:e[t+2]})?255:0;e[t]=e[t+1]=e[t+2]=n}}function k(e,t,{blackAndWhite:n}){if(!n||t!==1)return e;let r=A(e);return r?dr(r)<=128?`#000000`:`#FFFFFF`:e}var mr=/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;function A(e){let t=mr.exec(e);if(t){let[e,n,r]=t.slice(1).map(e=>Number.parseInt(e,16));return{r:e,g:n,b:r}}let n=rr.exec(e);if(n){let[e,t,r]=n.slice(1).map(Number);return{r:e,g:t,b:r}}}function hr(e){let t=A(e);return t?fr(t)?`#FFFFFF`:`#000000`:e}function gr(e){return ar.map((t,n)=>{let r=e[n]??tr[n];return _r(r,tr[n])?t:r})}function _r(e,t){let n=A(e),r=A(t);return!!n&&!!r&&n.r===r.r&&n.g===r.g&&n.b===r.b}function vr(e,{blackAndWhite:t}){let n=A(e)??{r:0,g:0,b:0};if(!t)return()=>n;let r=cr(n);return(e,t)=>lr(r,e,t)?yr:br}var yr={r:0,g:0,b:0},br={r:255,g:255,b:255};function xr(e,t,n){let r=t-1,i=``;for(let a=n;a<t;a++)for(let o=n;o<t;o++)(o===0||a===0||o===r||a===r||lr(e,o,a))&&(i+=`M${o-n} ${a-n}h1v1h-1z`);return{path:i,size:t-n}}function Sr(e,t,{r:n,g:r,b:i}){for(let a=0;a<e.length;a+=4)e[a+3]>=128&&t.set([n,r,i,255],a)}function j(e){e?.clearRect(0,0,e.canvas.width,e.canvas.height)}function Cr(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r)),a=Math.max(Math.abs(n),Math.abs(r));if((i+a)*(i+a)<2*a*a)return Math.abs(n)>Math.abs(r)?{x:t.x,y:e.y}:{x:e.x,y:t.y};let o=Math.floor((i+a)/2);return{x:e.x+Math.sign(n)*o,y:e.y+Math.sign(r)*o}}function wr(e,t){let n=t.x-e.x,r=t.y-e.y,i=Math.min(Math.abs(n),Math.abs(r));return{x:e.x+Math.sign(n)*i,y:e.y+Math.sign(r)*i}}function M(e,t,n,r=!1){n?.dispatchEvent(new CustomEvent(`coordinate`,{detail:{x:e.x,y:e.y},bubbles:!0,composed:!0})),Tr(Er(t.x-e.x,r),Er(t.y-e.y,r),n)}function Tr(e,t,n){n?.dispatchEvent(new CustomEvent(`area`,{detail:{width:e,height:t},bubbles:!0,composed:!0}))}function N(e){e?.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0}))}function Er(e,t){let n=Math.abs(e)+1;return t&&e<0?-n:n}function Dr(e,t){let[n,r]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],i=Math.abs(r.x-n.x),a=r.y-n.y,o=Math.sign(r.x-n.x),s=Math.max(i,a),c=[];for(let e=0;e<=s;e++)c.push(i>=a?{x:n.x+o*e,y:n.y+Or(a*e,s)}:{x:n.x+o*Or(i*e,s),y:n.y+e});return c}function Or(e,t){return t===0?0:-Math.floor((t-2*e)/(2*t))}function kr(e,t=`nonzero`){let n=new Map;return e.forEach((t,r)=>{let i=e[(r+1)%e.length],a=Math.sign(i.y-t.y);Ar(t,i).forEach((e,r)=>{let o=Math.min(t.y,i.y)+r,s=n.get(o)??[];s.push({x:e,direction:a}),n.set(o,s)})}),[...n].flatMap(([e,n])=>{let r=[...n].sort((e,t)=>e.x-t.x),i=0;return r.flatMap(({x:n,direction:a},o)=>{i+=a;let s=(o+1<r.length?r[o+1].x:n)-n;return(t===`evenodd`?i%2!=0:i!==0)&&s>0?[{x:n,y:e,width:s,height:1}]:[]})})}function Ar(e,t){let[n,r]=e.y<t.y?[e,t]:[t,e],i=r.x-n.x,a=r.y-n.y,o=Math.abs(i)<=a;return Array.from({length:a},(e,t)=>{if(o)return n.x+Math.floor((2*t*i+a)/(2*a));if(t===0)return n.x;let r=Math.ceil((2*t+1)*Math.abs(i)/(2*a))-1;return n.x+Math.sign(i)*r})}var jr=5,P=16,Mr=[11.25,33.75,56.25,78.75],Nr=[7,8],Pr=[11,12];function Fr(e,t,n=!1){let r=n?[...e,...e.slice(0,1)]:e,i=r.filter(({x:e,y:t},n)=>n===0||e!==r[n-1].x||t!==r[n-1].y);return i.length===0?[]:kr(Lr(i,Ir(t)))}function Ir(e){if(e<=jr){let t=e>>1,n=e-t;return[{x:n,y:n},{x:-t,y:n},{x:-t,y:-t},{x:n,y:-t}].flatMap(e=>Array(P/4).fill(e))}let t=Mr.map(t=>{let n=t*Math.PI/180;return{x:Math.floor(e/2*Math.cos(n)+.5),y:Math.floor(e/2*Math.sin(n)+.5)}}),n=[...t].reverse(),r=e-2*t[0].x;return[...t,...n.map(({x:e,y:t})=>({x:-e,y:t})),...t.map(({x:e,y:t})=>({x:-e,y:-t})),...n.map(({x:e,y:t})=>({x:e,y:-t}))].map(({x:e,y:t},n)=>({x:Nr.includes(n)?e-r:e,y:Pr.includes(n)?t-r:t}))}function Lr(e,t){if(e.length===1)return t.map(t=>Rr(e[0],t));let n=e.slice(1).map((t,n)=>{let r=e[n],i=t.x-r.x,a=t.y-r.y;return{from:r,to:t,dx:i,dy:a,corner:Br(i,a)}}),r=(e,n,r)=>r.map(r=>Rr(e,t[(n+r+P)%P])),i=(e,t)=>n.flatMap(({from:i,to:a,dx:o,dy:s,corner:c},l)=>{let u=[...r(i,c+e,[0]),...r(a,c+e,[0])],d=l+1<n.length?n[l+1]:void 0,f=!d||o*d.dy-s*d.dx>=0;if(!d||f!==t)return u;let p=(d.corner-c+P)%P,m=f?zr(p-1):zr(p&&P-p-1).map(e=>-e);return[...u,...r(a,c+e,m)]}),a=n[0],o=n[n.length-1],s=P/2,c=zr(7);return[...i(0,!0),...r(o.to,o.corner,c),...i(s,!1).reverse(),...r(a.from,a.corner+s,c)]}function Rr(e,t){return{x:e.x+t.x,y:e.y+t.y}}function zr(e){return Array.from({length:Math.max(e,0)},(e,t)=>t+1)}function Br(e,t){if(t<0||t===0&&e<0)return(Br(-e,-t)+P/2)%P;let n=Math.abs(e),r=[2*t>n,t>=n,t>=2*n].filter(Boolean).length;return e>=0?12+r:3-r}var Vr=2;function Hr(e,t){return Wr(e,t,!0)}function Ur(e,t){return Wr(e,t,!1)}function Wr(e,t,n){if(t>1)return Fr(e,t,n);let r=n?[...e,...e.slice(0,1)]:e;return r.slice(1).flatMap((e,t)=>Dr(r[t],e).map(e=>({...e,width:1,height:1})))}function Gr(e){let t=e.map(({y:e})=>e),n=[];for(let r=Math.min(...t);r<=Math.max(...t);r++){let t=qr(e,r);for(let e=0;e+1<t.length;e+=2){let i=Math.floor(t[e])+1,a=Math.ceil(t[e+1])-1;i<=a&&n.push({x:i,y:r,width:a-i+1,height:1})}}return n}function Kr(e){return[...Gr(e),...Hr(e,Vr)]}function qr(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+1)%e.length];r.y<=t!=a.y<=t&&n.push(r.x+(a.x-r.x)*(t-r.y)/(a.y-r.y))}),n.sort((e,t)=>e-t)}var Jr=500,Yr=2,Xr=2,Zr=class{constructor(e=()=>Date.now()){this.now=e,this.corners=[],this.isSettingCorner=!1,this.hasDrawnOnPress=!1}onPointerDown(e,t,n,r,i={x:e*n.magnifierSize,y:t*n.magnifierSize}){let a={screenPosition:i,time:this.now(),button:r.stroke.key},o=this.lastPress?.button===a.button&&a.time-this.lastPress.time<=Jr&&Qr(a.screenPosition,this.lastPress.screenPosition,Yr);this.lastPress=a,this.hasDrawnOnPress=!1,this.corners.length>0&&o?this.hasDrawnOnPress=this.close(n):(this.corners.length===0&&(this.corners=[{x:e,y:t}],this.color=r,O(n.element)),this.isSettingCorner=!0,this.drawPreview(n,this.getCorner(e,t,n)))}onPointerMove(e,t,n){this.isSettingCorner&&this.drawPreview(n,this.getCorner(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingCorner)return this.hasDrawnOnPress;this.isSettingCorner=!1;let r=this.getCorner(e,t,n);this.corners.push(r);let i=Xr*n.lineWidth;return Qr(r,this.corners[0],i)?this.corners.length>2?this.close(n):(this.end(n),!1):(this.drawPreview(n),!1)}isDrawing(){return this.corners.length>0}onFinish(e){return this.close(e)}onCancel(e){return this.end(e).length>0}getCorner(e,t,{shiftKey:n}){let r={x:e,y:t},i=this.corners[this.corners.length-1];return n&&i?Cr(i,r):r}drawPreview(e,t){let{previewContext:n,canvas:r,element:i,lineWidth:a}=e;if(!n||!r||!this.color)return;let o=t?[...this.corners,t]:this.corners,s=o.map(({x:e})=>e),c=o.map(({y:e})=>e);Tr(Math.max(...s)-Math.min(...s)+2*a,Math.max(...c)-Math.min(...c)+2*a,i),j(n),n.fillStyle=k(this.color.stroke.value,a,e),$r(n,Ur(o,a))}end({previewContext:e,element:t}){let{corners:n}=this;return this.corners=[],this.color=void 0,this.lastPress=void 0,this.isSettingCorner=!1,j(e),n.length>0&&(N(t),O(t)),n}close(e){let{color:t}=this,n=this.end(e),{context:r,canvas:i,fillStyle:a,lineWidth:o}=e;return!r||!i||!t||n.length<2?!1:a.stroke?(a.fill&&(r.fillStyle=t.fill.value,$r(r,Gr(n))),r.fillStyle=k(t.stroke.value,o,e),$r(r,Hr(n,o)),!0):(r.fillStyle=t.fill.value,$r(r,Kr(n)),!0)}};function Qr(e,t,n){return Math.abs(e.x-t.x)<=n&&Math.abs(e.y-t.y)<=n}function $r(e,t){for(let{x:n,y:r,width:i,height:a}of t)e.fillRect(n,r,i,a)}var ei=2;function ti(e,t,n,r=1/0){if(n>1)return ii(e,t,n,r).map(({outline:e})=>e);let i=di(e,t,r);return i.map((e,t)=>{let n=fi(i,t);return n?[{left:e.left,right:n.left-1},{left:n.right+1,right:e.right}]:[e]})}function ni(e,t,n,r=1/0){if(n>1)return ii(e,t,n,r).map(({interior:e})=>e);let i=di(e,t,r);return i.map((e,t)=>{let n=fi(i,t);return n?[n]:[]})}function ri(e,t,n=1/0){return ii(e,t,ei,n).map(({outline:e,interior:t})=>{let n=[...e,...t];return n.length?[{left:Math.min(...n.map(({left:e})=>e)),right:Math.max(...n.map(({right:e})=>e))}]:[]})}function ii(e,t,n,r){let i=oi(e-2*n,t-2*n,r-2*n);return si(e,t,r).map((e,t)=>{let r=i[t-n];if(!e)return{outline:[],interior:[]};if(!r)return{outline:[e],interior:[]};let a=r.left+n,o=r.right+n;return{outline:[{left:e.left,right:a-1},{left:Math.min(e.right,o)+1,right:Math.max(e.right,o)}].filter(ai),interior:[{left:a,right:Math.min(e.right,o)}].filter(ai)}})}function ai({left:e,right:t}){return e<=t}function oi(e,t,n){return n>0?si(e,t,n):e>0&&t>0?Array(t).fill({left:0,right:e-1}):[]}function si(e,t,n){if(e<2||t<2)return[];let r=Math.min(e,n),i=Math.min(t,n),a=Math.floor((r-1)/2),o=Math.floor((i-1)/2),s=pi(a,o),c=i%2==1,l=a>0&&s[o]===0,u=l&&r%2==1,d=s;u?d=li(s,c):c&&(d=ui(s));let f=ci(e,t,s,d);return u?f[0]=void 0:l&&c&&(f[t-1]=void 0),f}function ci(e,t,n,r){let i=n[0],a=n.length-1,o=[];for(let s=0;s<t;s++){let c=s>a,l=Math.max(c?s-(t-1-a):a-s,0),u=c?r:n,d=i-n[l],f=e-1-i+u[l];o.push(d<=f?{left:d,right:f}:void 0)}return o}function li(e,t){let n=e.filter(t=>t===e[0]).length,r=t?n:Math.ceil(n/2);return e.map((e,t)=>t<r?e:e-1)}function ui(e){let t=[...e];for(let n=1;n<e.length;n++){let r=(e[n+1]??-1)+1;if(e[n]>r){t[n]=r;break}}return t}function di(e,t,n){if(e<2||t<2)return[];let r=Math.floor((Math.min(e,n)-1)/2),i=Math.floor((Math.min(t,n)-1)/2),a=pi(r,i),o=[];for(let n=0;n<t;n++){let s=r-a[Math.max(n<=i?i-n:n-(t-1-i),0)];o.push({left:s,right:e-1-s})}return o}function fi(e,t){let n=e[t-1],r=e[t+1];if(!n||!r)return;let i=Math.max(e[t].left+1,n.left,r.left),a=Math.min(e[t].right-1,n.right,r.right);return i<=a?{left:i,right:a}:void 0}function pi(e,t){let n=e>t,r=mi(Math.min(e,t),Math.max(e,t)),i=Array(t+1).fill(0);for(let e of r){let[t,r]=n?[e[1],e[0]]:e;i[r]=Math.max(i[r],t)}for(let e=t-1;e>=0;e--)i[e]=Math.max(i[e],i[e+1]);return i}function mi(e,t){let n=e*e,r=t*t,i=0,a=t,o=[[i,a]],s=4*r-4*n*t+n;for(;a>0&&i<e&&r*i<n*a;){if(s<0){if(r*(i+1)>=n*a&&hi(n,r,i+1,a)>=0)break;s+=4*r*(2*i+3)}else s+=4*(r*(2*i+3)+n*(2-2*a)),a--;i++,o.push([i,a])}for(s=hi(n,r,i,a);a>0;)s<0?(s+=4*(r*(2*i+2)+n*(3-2*a)),i++):s+=4*n*(3-2*a),a--,o.push([i,a]);return o.push([e,0]),o}function hi(e,t,n,r){return 4*t*(n*n+n)+t+4*e*(r-1)*(r-1)-4*e*t}var gi=10;function _i(e,t,n){let[r,i]=e.y<t.y||e.y===t.y&&e.x<=t.x?[e,t]:[t,e],a=yi(n);return[...vi(a,r),...vi(Si(i.x-r.x,i.y-r.y,n),r),...vi(a,i)]}function vi(e,{x:t,y:n}){return e.map(e=>({...e,x:e.x+t,y:e.y+n}))}function yi(e){let t=e>>1;return bi(e).map(({left:e,right:n},r)=>({x:e-t,y:r-t,width:n-e+1,height:1}))}function bi(e){return e===1?[{left:0,right:0}]:e===6?[2,1,0,0,1,2].map(e=>({left:e,right:5-e})):ti(e,e,1).map(e=>({left:e[0].left,right:e[e.length-1].right}))}function xi(e){return bi(e+1)}function Si(e,t,n){if(e===0&&t===0)return[];let r=Ci(e,t,n),i=n>>1;return vi(Math.abs(e)>t?Di(e,t,n,r):Ti(e,t,r),{x:-i,y:-i})}function Ci(e,t,n){let r=xi(n);if(t===0)return{left:{x:r[n].left,y:n},right:{x:r[0].right,y:0}};let i=(n,i)=>{let a=r.map((r,a)=>i*wi({x:r[n],y:a},e,t)),o=a.findIndex((e,t)=>t+1<a.length&&a[t+1]<e),s=o<0?a:a.slice(0,o+1),c=s.indexOf(Math.max(...s));return{x:r[c][n],y:c}};return{left:i(`left`,-1),right:i(`right`,1)}}function wi(e,t,n){let r=Math.floor(gi*e.y*Math.abs(t)/n);return gi*e.x-Math.sign(t)*r}function Ti(e,t,{left:n,right:r}){let i=[r,{x:r.x+e,y:r.y+t},{x:n.x+e,y:n.y+t},n],a=Math.min(n.y,r.y),o=Math.max(n.y,r.y)+t,s=[];for(let e=a;e<o;e++){let t=i.flatMap((t,n)=>Ei(t,i[(n+1)%i.length],e)),n=Math.min(...t)+1,r=Math.max(...t);n<=r&&s.push({x:n,y:e,width:r-n+1,height:1})}return s}function Ei(e,t,n){if(n<Math.min(e.y,t.y)||n>Math.max(e.y,t.y))return[];if(e.y===t.y)return[e.x-1,t.x-1];let r=Math.sign(t.y-e.y),i=r*(t.x-e.x)*(n-e.y),a=r*(t.y-e.y);return[e.x+Math.floor((2*i-a)/(2*a))]}function Di(e,t,n,r){let i=Math.abs(e),a=e<0,o=({x:e,y:t})=>a?{x:n-e,y:t}:{x:e,y:t},[s,c]=a?[o(r.left),o(r.right)]:[r.right,r.left],l=e=>{let n=Math.max(0,Math.min(i,e)),r=Math.floor((2*t*n+i)/(2*i));return t>0&&n>0?Math.max(r,1):r},u=[];for(let e=c.x+1;e<=i+s.x;e++){let t=e>s.x?s.y+l(e-s.x):Oi(s,c,e),r=c.y-1+l(e-c.x);u.push({x:a?n-e:e-1,y:t,width:1,height:r-t+1})}return u}function Oi(e,t,n){let r=Math.sign(t.x-e.x),i=r*(n-e.x)*(t.y-e.y),a=r*(t.x-e.x);return e.y+Math.floor((2*i-a)/(2*a))+1}function ki(e,t,n){return n>1?_i(e,t,n):Dr(e,t).map(e=>({...e,width:1,height:1}))}function Ai(e,t){for(let n of e)t.fillRect(n.x,n.y,n.width,n.height)}function ji(e,t,n,r){Ai(ki(e,t,n),r)}function Mi(e,t){let n=t.x-e.x,r=t.y-e.y;return r===0?`horizontal`:n===0?`vertical`:n>0==r>0?`falling`:`rising`}function Ni(e,t,n){let r=n.x-t.x,i=n.y-t.y,a=Math.min(Math.abs(r),Math.abs(i));switch(e){case`horizontal`:return{x:n.x,y:t.y};case`vertical`:return{x:t.x,y:n.y};case`falling`:return r<0&&i<0?{x:t.x-a,y:t.y-a}:{x:t.x+a,y:t.y+a};case`rising`:return r<0&&i>0?{x:t.x-a,y:t.y+a}:{x:t.x+a,y:t.y-a}}}var Pi=class{constructor(){this.isLockedByShift=!1,this.from={x:0,y:0},this.to={x:0,y:0},this.pointer={x:0,y:0}}onPointerDown(e,t,n,r){this.color=r,this.from=this.to=this.pointer={x:e,y:t},this.lock=void 0,this.draw(n)}onPointerMove(e,t,n){e!==this.pointer.x||t!==this.pointer.y?(this.pointer={x:e,y:t},this.from=this.to,this.to=this.getTarget(this.pointer,n)):n.shiftKey||(this.lock=void 0),this.draw(n)}paint(e,t,{context:n}){n&&(n.fillStyle=t.stroke.value,Ai(e,n))}getTarget(e,{shiftKey:t}){return!this.isLockedByShift||!t?(this.lock=void 0,e):(this.lock??=Mi(this.to,e),Ni(this.lock,this.to,e))}draw(e){this.color&&this.paint(this.getStroke(this.from,this.to,e),this.color,e)}},Fi=class extends Pi{constructor(...e){super(...e),this.isLockedByShift=!0}getStroke(e,t,{pencilSize:n}){return ki(e,t,n)}paint(e,{stroke:t},n){let{context:r,pencilSize:i}=n;r&&(r.fillStyle=k(t.value,i,n),Ai(e,r))}};function Ii({data:e,width:t,height:n},r,i,{r:a,g:o,b:s}){if(r<0||i<0||r>=t||i>=n)return;let c=new Uint32Array(e.buffer,e.byteOffset,t*n),[l]=new Uint32Array(new Uint8Array([a,o,s,255]).buffer),u=i*t+r,d=c[u];if(d===l)return;let f=[u];for(let e=f.pop();e!==void 0;e=f.pop()){if(c[e]!==d)continue;let n=e-e%t,r=n+t-1,i=e;for(;i>n&&c[i-1]===d;)i--;let a=e;for(;a<r&&c[a+1]===d;)a++;c.fill(l,i,a+1),n>0&&f.push(...Li(c,d,i-t,a-t)),r+1<c.length&&f.push(...Li(c,d,i+t,a+t))}}function Li(e,t,n,r){let i=[];for(let a=n;a<=r;a++)e[a]===t&&(a===n||e[a-1]!==t)&&i.push(a);return i}function Ri({data:e,width:t,height:n},r,i,a){let o=new Uint8ClampedArray(e),s=4*(i*t+r),c={r:e[s]^1,g:e[s+1],b:e[s+2]};Ii({data:o,width:t,height:n},r,i,c);for(let n=0;n<e.length;n+=4)if(o[n]!==e[n]){let r=n/4,{r:i,g:o,b:s}=a(r%t,Math.floor(r/t));e[n]=i,e[n+1]=o,e[n+2]=s}}var zi=class{onPointerDown(e,t,n,r){let{canvas:i,context:a,blackAndWhite:o}=n;if(i&&a){let s=a.getImageData(0,0,i.width,i.height);o?Ri(s,e,t,vr(r.stroke.value,n)):Ii(s,e,t,ir(r.stroke.value)),a.putImageData(s,0,0)}}};function Bi(e,t,{type:n,size:r}){if(n===`circle`||r===1)return ki(e,t,r);let i=Vi(n,r);return kr(Hi([e,t].flatMap(({x:e,y:t})=>i.map(n=>({x:e+n.x,y:t+n.y})))))}function Vi(e,t){let n=-(t>>1),r=n+t;switch(e){case`square`:return[{x:n,y:n},{x:r,y:n},{x:r,y:r},{x:n,y:r}];case`forward-diagonal`:return[{x:r-1,y:n},{x:r,y:n},{x:n,y:r},{x:n-1,y:r}];case`backward-diagonal`:return[{x:n,y:n},{x:n+1,y:n},{x:r+1,y:r},{x:r,y:r}];default:throw Error(`Unknown brush type.`)}}function Hi(e){let t=[...e].sort((e,t)=>e.x-t.x||e.y-t.y);return[...Ui(t),...Ui([...t].reverse())]}function Ui(e){let t=[];for(let n of e){for(;t.length>=2&&!Wi(t[t.length-2],t[t.length-1],n);)t.pop();t.push(n)}return t.slice(0,-1)}function Wi(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)>0}var Gi=class extends Pi{onPointerHover(e,t,n,r){let{canvas:i,previewContext:a}=n;if(i&&a){j(a),a.fillStyle=r.stroke.value;let i={x:e,y:t};Ai(this.getStroke(i,i,n),a)}}getStroke(e,t,{brush:n}){return Bi(e,t,n)}},Ki=1/3;function qi(e,t,n,r){let[i=e,a=i]=n,o=n.length>0?Ji([e,i,a,t]):[e,t];return r>1?Fr(o,r):o.slice(1).flatMap((e,t)=>Dr(o[t],e).filter(({x:t,y:n})=>t!==e.x||n!==e.y).map(e=>({...e,width:1,height:1})))}function Ji(e){if(Yi(e))return[Qi(e[0]),Qi(e[3])];let[t,n]=Xi(e);return[...Ji(t).slice(0,-1),...Ji(n)]}function Yi([e,t,n,r]){return Math.max(Math.abs(e.x-2*t.x+n.x),Math.abs(e.y-2*t.y+n.y),Math.abs(t.x-2*n.x+r.x),Math.abs(t.y-2*n.y+r.y))<=2*Ki}function Xi([e,t,n,r]){let i=Zi(e,t),a=Zi(t,n),o=Zi(n,r),s=Zi(i,a),c=Zi(a,o),l=Zi(s,c);return[[e,i,s,l],[l,c,o,r]]}function Zi(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2}}function Qi({x:e,y:t}){return{x:Math.floor(e+.5),y:Math.floor(t+.5)}}var $i=3,ea=class{constructor(){this.points=[],this.isSettingPoint=!1}onPointerDown(e,t,n,r){this.color=r,this.isSettingPoint=!0,this.start??={x:e,y:t},this.drawPreview(n,this.getPoint(e,t,n))}onPointerMove(e,t,n){this.isSettingPoint&&this.drawPreview(n,this.getPoint(e,t,n))}onPointerUp(e,t,n){if(!this.isSettingPoint)return!1;this.isSettingPoint=!1;let r=this.getPoint(e,t,n);if(this.points.push(r),this.points.length<$i)return this.drawPreview(n,r),!1;let{start:i,points:a,color:o}=this;this.end(n);let{context:s,lineWidth:c}=n;return!s||!i||!o?!1:(s.fillStyle=k(o.stroke.value,c,n),ta(s,i,a,c),!0)}onFinish(e){return this.end(e),!1}onCancel(e){return this.end(e),!1}getPoint(e,t,{shiftKey:n}){let r={x:e,y:t};return n&&this.start&&this.points.length===0?Cr(this.start,r):r}drawPreview(e,t){let{previewContext:n,element:r,lineWidth:i}=e,{start:a,color:o}=this;n&&a&&o&&(M(a,t,r,!0),j(n),n.fillStyle=k(o.stroke.value,i,e),ta(n,a,this.isSettingPoint?[...this.points,t]:this.points,i))}end({previewContext:e,element:t}){let n=this.start!==void 0;this.start=void 0,this.points=[],this.color=void 0,this.isSettingPoint=!1,j(e),n&&N(t)}};function ta(e,t,[n,...r],i){for(let a of qi(t,n,r,i))e.fillRect(a.x,a.y,a.width,a.height)}var na=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,{element:n}){this.startPosition={x:e,y:t},M(this.startPosition,{x:e,y:t},n,!0)}onPointerMove(e,t,n,r){let{canvas:i,element:a,previewContext:o}=n,s=this.getEnd(e,t,n);i&&o&&this.draw(s,n,r,o),M(this.startPosition,s,a,!0)}onPointerUp(e,t,n,r){let{canvas:i,context:a,element:o}=n;if(i&&a){let i=this.getEnd(e,t,n);this.draw(i,n,r,a)}N(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?wr(this.startPosition,r):r}draw({x:e,y:t},n,r,i){j(n.previewContext);let a={left:Math.min(this.startPosition.x,e),top:Math.min(this.startPosition.y,t),width:Math.abs(e-this.startPosition.x),height:Math.abs(t-this.startPosition.y)};this.drawShape(a,n,r,i)}},ra=class extends na{drawShape({left:e,top:t,width:n,height:r},i,a,o){let{fillStyle:s,lineWidth:c}=i;if(!s.stroke){o.fillStyle=a.fill.value,o.fillRect(e,t,n,r);return}if(c===1&&n===1&&r===1)return;let l=n-2*c,u=r-2*c;if(o.fillStyle=k(a.stroke.value,c,i),l<=0||u<=0){o.fillRect(e,t,n,r);return}let d=e+c,f=t+c;o.fillRect(e,t,n,c),o.fillRect(e,f+u,n,c),o.fillRect(e,f,c,u),o.fillRect(d+l,f,c,u),s.fill&&(o.fillStyle=a.fill.value,o.fillRect(d,f,l,u))}},ia=class extends na{constructor(...e){super(...e),this.cornerSize=1/0}drawShape(e,t,n,r){let{width:i,height:a}=e,{fillStyle:o,lineWidth:s}=t;if(!o.stroke){let t=ri(i,a,this.cornerSize);this.drawRows(r,e,t,n.fill.value);return}if(o.fill){let t=ni(i,a,s,this.cornerSize);this.drawRows(r,e,t,n.fill.value)}let c=ti(i,a,s,this.cornerSize);this.drawRows(r,e,c,k(n.stroke.value,s,t))}drawRows(e,t,n,r){e.fillStyle=r,n.forEach((n,r)=>{for(let{left:i,right:a}of n)e.fillRect(t.left+i,t.top+r,a-i+1,1)})}},aa=class extends ia{constructor(...e){super(...e),this.cornerSize=18}},oa=class{constructor(){this.startPosition={x:0,y:0}}onPointerDown(e,t,n,r){let{previewContext:i,context:a,element:o,lineWidth:s}=n;i&&a&&(this.startPosition={x:e,y:t},i.fillStyle=a.fillStyle=k(r.stroke.value,s,n),M(this.startPosition,{x:e,y:t},o,!0))}onPointerMove(e,t,n){let{previewContext:r,canvas:i,element:a,lineWidth:o}=n;if(i&&r){let i=this.getEnd(e,t,n);this.drawLine(i.x,i.y,r,r,o),M(this.startPosition,i,a,!0)}}onPointerUp(e,t,n){let{previewContext:r,context:i,canvas:a,element:o,lineWidth:s}=n;if(r&&i&&a){let a=this.getEnd(e,t,n);this.drawLine(a.x,a.y,i,r,s)}N(o)}getEnd(e,t,{shiftKey:n}){let r={x:e,y:t};return n?Cr(this.startPosition,r):r}drawLine(e,t,n,r,i){j(r),ji(this.startPosition,{x:e,y:t},i,n)}};function sa(e,t,n){j(n),n?.setLineDash([4]),n?.strokeRect(e.x+.5,e.y+.5,t.x-e.x,t.y-e.y),n?.setLineDash([])}var ca=new WeakMap,la=new WeakMap;function ua(e,t){let n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),`fillStyle`);if(!n?.get||!n.set)return;let r=n.set.bind(e),i=n.get.call(e);ca.set(e,e=>{i=e,r(e)}),Object.defineProperty(e,"fillStyle",{configurable:!0,get:()=>i,set:n=>{i=n;let a=typeof n==`string`&&t()?da(e,n):void 0;r(a??n)}})}function da(e,t){let n=A(t);if(!n)return;let r=cr(n),i=la.get(e);return i||(i=new Map,la.set(e,i)),i.has(r)||i.set(r,fa(e,r)),i.get(r)??void 0}function fa(e,t){let n=document.createElement(`canvas`);n.width=n.height=8;let r=n.getContext(`2d`);if(!r)return null;let i=r.createImageData(8,8);for(let e=0;e<8;e++)for(let n=0;n<8;n++){let r=lr(t,n,e)?0:255;i.data.set([r,r,r,255],4*(e*8+n))}return r.putImageData(i,0,0),e.createPattern(n,`repeat`)}function pa(e,t){let n=ca.get(e);n?n(t):e.fillStyle=t}var ma=2,ha={"000000":`ffffff`,ffffff:`808080`,8e5:`00ffff`,"008000":`ff00ff`,"000080":`0000ff`,808040:`ffff00`,"0080ff":`00ff00`,"4000ff":`ff0000`,ff0000:`c0c0c0`,"00ff00":`008080`,"0000ff":`800080`,ffff80:`000080`,"80ffff":`808000`,ff0080:`008000`,...Object.fromEntries([`808080`,`808000`,`008080`,`800080`,`004040`,`004080`,`804000`,`c0c0c0`,`ffff00`,`00ffff`,`ff00ff`,`00ff80`,`8080ff`,`ff8040`].map(e=>[e,`c0c0c0`]))};function ga(e){let t=e.map(({x:e})=>e),n=e.map(({y:e})=>e),r=Math.min(...t)-1,i=Math.min(...n)-1,a=Math.max(...t)+2-r,o=Math.max(...n)+2-i;return{x:r,y:i,width:a,height:o,mask:_a(e,a,o),path:e}}function _a(e,t,n){let r=Math.min(...e.map(({x:e})=>e))-1,i=Math.min(...e.map(({y:e})=>e))-1,a=new Uint8Array(t*n);return kr(e,`evenodd`).forEach(e=>{let o=e.y-i,s=Math.max(e.x-r,0),c=Math.min(e.x-r+e.width,t);o>=0&&o<n&&c>s&&a.fill(1,o*t+s,o*t+c)}),a}function va(e,t){return Ur([e,t],ma)}function ya(e,t,n,r=!1){return r&&e===t&&t===n&&(e===0||e===255)?e===0?`#ffffff`:`#000000`:`#${ha[[e,t,n].map(e=>e.toString(16).padStart(2,`0`)).join(``)]??ha[xa(e,t,n)]}`}function ba(e,t,{canvas:n,context:r,previewContext:i,blackAndWhite:a}){if(!n||!r||!i)return;let o=va(e,t).flatMap(e=>{let t=Math.max(e.x,0),r=Math.min(e.x+e.width,n.width);return e.y>=0&&e.y<n.height&&t<r?[{...e,x:t,width:r-t}]:[]});if(o.length===0)return;let s=Math.min(...o.map(({x:e})=>e)),c=Math.min(...o.map(({y:e})=>e)),l=Math.max(...o.map(({x:e,width:t})=>e+t)),u=Math.max(...o.map(({y:e})=>e+1)),{data:d}=r.getImageData(s,c,l-s,u-c);o.forEach(({x:e,y:t,width:n})=>{for(let r=e;r<e+n;r++){let e=4*((t-c)*(l-s)+r-s);pa(i,ya(d[e],d[e+1],d[e+2],a)),i.fillRect(r,t,1,1)}})}function xa(e,t,n){let r=``,i=1/0;return Object.keys(ha).forEach(a=>{let{r:o,g:s,b:c}=ir(`#${a}`),l=(e-o)**2+(t-s)**2+(n-c)**2;l<i&&(r=a,i=l)}),r}function Sa(e,t,n,r=!1){let i=Array.from({length:t},(e,t)=>t);if(t===e)return i;if(Math.abs(t-e)===1)return i.map(t=>Math.min(t,e-1));let a=Math.floor(e/2);if(t>e){let o=n===`columns`&&!r?Math.max(a-1,0):a;return i.map(n=>Math.floor((n*e+o)/t))}return i.map(r=>{let i=(r+1)*e-Math.floor(t/2),a=Math.floor(i/t);return i%t===0&&(n===`rows`||r===0)?a-1:a})}function Ca(e,{width:t,height:n}){let r=wa(e.map(({x:e})=>e),t),i=wa(e.map(({y:e})=>e),n);return r.map((e,t)=>({x:e,y:i[t]}))}function wa(e,t){let n=Math.max(...e)-Math.min(...e)+3,r=10*t/n,i=r>=10?Math.floor(r):Math.ceil(r);return e.map(e=>Math.floor((e*i+5)/10))}function Ta(e,t,n,r,i=!1){let a=e.createImageData(n,r);return Ea(Da(t),t.width,Da(a),n,i),a}function Ea(e,t,n,r,i=!1){let a=n.length/r,o=Sa(t,r,`columns`,i),s=Sa(e.length/t,a,`rows`);for(let i=0;i<a;i++){let a=s[i]*t;for(let t=0;t<r;t++)n[i*r+t]=e[a+o[t]]}}function Da({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function Oa(e,t){let{context:n,selection:r,colors:i}=e;n&&r&&!r.pixels&&(r.pixels=Ia(n,r,i.secondary),t||La(n,r,i.secondary))}function ka(e,{x:t,y:n,width:r,height:i}){let{colors:a,context:o,drawOpaque:s,selection:c}=e;o&&c&&(Oa(e,!1),c.pixels&&(c.path&&(c.path=Ca(c.path,{width:r,height:i}),c.mask=_a(c.path,r,i),c.leftOutWhite={secondary:a.secondary,drawOpaque:s}),c.pixels=Ta(o,c.pixels,r,i),Object.assign(c,{x:t,y:n,width:r,height:i})))}function Aa(e,t){e.colors.secondary=t,e.selection&&(e.selection.leftOutWhite=void 0)}function ja(e){Ra(e)}function Ma(e){let{colors:t,drawOpaque:n,previewContext:r,selection:i}=e;if(!r||!i?.pixels)return;j(r);let{x:a,y:o,pixels:s,mask:c}=i;if(n&&!c){r.putImageData(s,a,o);return}let{width:l,height:u}=s,d=r.createImageData(l,u),f=za(i,t.secondary,n);for(let e=0;e<l*u;e++)if(!f(e)){let t=4*e;d.data.set(s.data.subarray(t,t+4),t)}r.putImageData(d,a,o)}function Na(e){let t=!!e.selection?.pixels;return t&&(ja(e),j(e.previewContext)),e.selection=null,t}function Pa(e){let t=!!e.selection?.pixels;return t&&(j(e.previewContext),e.history?.revert()),e.selection=null,t}function Fa(e){let{context:t,colors:n,previewContext:r,selection:i}=e;t&&i&&(i.pixels?j(r):La(t,i,n.secondary),e.selection=null)}function Ia(e,{x:t,y:n,width:r,height:i,mask:a},o){let s=e.getImageData(t,n,r,i);if(a){let{r:e,g:t,b:n}=ir(o);a.forEach((r,i)=>{r||s.data.set([e,t,n,255],4*i)})}return s}function La(e,{x:t,y:n,width:r,height:i,mask:a},o){if(e.fillStyle=o,!a)e.fillRect(t,n,r,i);else for(let o=0;o<i;o++){let i=0;for(;i<r;){let s=i;for(;i<r&&a[o*r+i];)i++;i>s&&e.fillRect(t+s,n+o,i-s,1),i++}}}function Ra({colors:e,context:t,drawOpaque:n,selection:r}){if(!t||!r?.pixels)return;let{x:i,y:a,pixels:o,mask:s}=r;if(n&&!s){t.putImageData(o,i,a);return}let c=Math.max(0,i),l=Math.max(0,a),u=Math.min(t.canvas.width,i+o.width)-c,d=Math.min(t.canvas.height,a+o.height)-l;if(u<=0||d<=0)return;let f=za(r,e.secondary,n),p=t.getImageData(c,l,u,d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=(l+e-a)*o.width+c+t-i,r=4*n;f(n)||p.data.set(o.data.subarray(r,r+4),4*(e*u+t))}t.putImageData(p,c,l)}function za(e,t,n){let{pixels:r,mask:i}=e,a=()=>!1,o=r&&!n?Va(r,t):a,s=r&&Ba(e,t,n)?Va(r,`#ffffff`):a;return e=>!!i&&!i[e]||o(4*e)||s(4*e)}function Ba(e,t,n){let r=e.leftOutWhite;if(!r)return!1;let i=ir(t),a=ir(r.secondary),o=r.drawOpaque===n&&i.r===a.r&&i.g===a.g&&i.b===a.b;return o||(e.leftOutWhite=void 0),o}function Va({data:e},t){let{r:n,g:r,b:i}=ir(t);return t=>e[t]===n&&e[t+1]===r&&e[t+2]===i}var Ha=2;function Ua({x:e,y:t,width:n,height:r},i){let a=e*i-Ha,o=t*i-Ha,s=(e+n)*i-1+Ha,c=(t+r)*i-1+Ha,l=a+Math.ceil((s-a+1)/2),u=o+Math.ceil((c-o+1)/2);return{left:a,top:o,right:s,bottom:c,middle:{x:l,y:u},patternOffset:{x:Ja(a,8),y:Ja(o-1,8)},handles:[{x:a,y:o},{x:l,y:o},{x:s,y:o},{x:a,y:u},{x:s,y:u},{x:a,y:c},{x:l,y:c},{x:s,y:c}]}}function Wa({horizontal:e,vertical:t}){return e===`middle`&&t===`middle`}function Ga({left:e,top:t,right:n,bottom:r,middle:i},a){let o=Math.floor(a.x),s=Math.floor(a.y);if(o<e-1||o>n+1||s<t-1||s>r+1)return;let c=qa(o,e,i.x,n),l=qa(s,t,i.y,r);return c===void 0||l===void 0?{horizontal:`middle`,vertical:`middle`}:{horizontal:[`left`,`middle`,`right`][c],vertical:[`top`,`middle`,`bottom`][l]}}function Ka(e){let{horizontal:t,vertical:n}=e;return Wa(e)?`move`:n===`middle`?`ew-resize`:t===`middle`?`ns-resize`:t===`left`==(n===`top`)?`nwse-resize`:`nesw-resize`}function qa(e,t,n,r){return e===t||e===t+1?0:Math.abs(e-r)<=1?2:Math.abs(e-n)<=1?1:void 0}function Ja(e,t){return(e%t+t)%t}var Ya={horizontal:`middle`,vertical:`middle`};function Xa(e,t){return!!e&&Math.floor(e.x)===Math.floor(t.x)&&Math.floor(e.y)===Math.floor(t.y)}var Za=class{constructor(){this.startPosition={x:0,y:0},this.scaledInDrag=!1,this.opensMenu=!1,this.ignoresDrag=!1}onPointerDown(e,t,n,r,i){let a=this.onScreen(e,t,n,i);this.pressPosition=a,this.grip=void 0,this.handle=void 0,this.opensMenu=r?.stroke.key===`secondary`,this.ignoresDrag=!1;let{selection:o}=n,s=this.hit(n,a);o&&s&&this.opensMenu?(this.ignoresDrag=!0,Wa(s)&&this.requestMenu({x:e,y:t},!0,n)):o&&s?Wa(s)?(this.grip={x:e-o.x,y:t-o.y},this.heldAt=a,this.scaledInDrag=!1,this.scaledAt=void 0):this.handle=s:(this.beginArea(e,t),Na(n)&&n.history?.commit(),O(n.element))}onPointerMove(e,t,n,r,i){let{selection:a}=n,o=this.onScreen(e,t,n,i);this.ignoresDrag||(this.grip?(this.heldAt=o,Xa(this.scaledAt,o)||!a?.moving&&this.isAtPress(o)||this.moveSelection(e,t,n)):this.handle?(a?.outline||!this.isAtPress(o))&&this.showStretch(e,t,n):this.dragArea(e,t,n))}onPointerUp(e,t,n,r,i){let a=this.onScreen(e,t,n,i);if(this.ignoresDrag)return this.ignoresDrag=!1,!1;if(this.grip)return this.endMove(e,t,n,a),!1;if(this.handle)return this.endStretch(e,t,n,a),!1;let{element:o,previewContext:s}=n;j(s),N(o);let c=this.endArea(e,t,n);c&&(n.selection=c,O(o));let l=this.opensMenu&&this.getMenuPointAfterArea(n,e,t);l&&this.requestMenu(l,!1,n)}isDrawing(e){return!!e?.selection?.pixels}onFinish(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=Na(e);return t&&O(e.element),n}onCancel(e){this.grip=void 0,this.handle=void 0;let t=!!e.selection,n=Pa(e);return t&&O(e.element),n}onDragCancel(e){let{element:t,selection:n}=e;return this.ignoresDrag?(this.ignoresDrag=!1,!0):!this.handle||!n?!1:(this.handle=void 0,n.outline=void 0,N(t),O(t),!0)}getCursor(e,t,n,r){let i=this.grip?Ya:this.handle,a=this.onScreen(e,t,n,r),o=i??this.hit(n,a);return o&&Ka(o)}getMenuPointAfterArea(e,t,n){return{x:t,y:n}}requestMenu(e,t,{element:n}){this.opensMenu=!1,n?.dispatchEvent(new CustomEvent(`selection-menu`,{detail:{point:e,onPress:t}}))}beginArea(e,t){this.startPosition={x:e,y:t}}dragArea(e,t,n){let{element:r,previewContext:i}=n,a=this.getEndPosition(e,t,n);sa(this.startPosition,a,i),M(this.startPosition,a,r)}endArea(e,t,n){let r=this.startPosition,i=this.getEndPosition(e,t,n);if(i.x!==r.x&&i.y!==r.y)return{x:Math.min(r.x,i.x),y:Math.min(r.y,i.y),width:Math.abs(i.x-r.x)+1,height:Math.abs(i.y-r.y)+1}}moveSelection(e,t,n){let{ctrlKey:r,element:i,selection:a,shiftKey:o}=n;if(!a||!this.grip)return;if(!a.moving){a.moving=!0;let e=r||o;a.pixels?e&&ja(n):Oa(n,e),O(i)}let s=this.getScaleShift(a);a.x=e-this.grip.x-s.x,a.y=t-this.grip.y-s.y,this.scaledAt=void 0,o&&ja(n),i?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endMove(e,t,n,r){let{element:i,selection:a}=n,o=this.grip;!a||!o||(a.moving||e-o.x!==a.x||t-o.y!==a.y||!this.isAtPress(r))&&(Xa(this.scaledAt,r)||this.moveSelection(e,t,n),a.moving=!1,O(i)),this.grip=void 0}onScaleWhileHeld(){return this.grip?(this.scaledInDrag=!0,this.scaledAt=this.heldAt,!0):!1}getScaleShift({width:e,height:t}){return this.scaledInDrag?{x:Math.floor(e/2),y:Math.floor(t/2)}:{x:0,y:0}}showStretch(e,t,n){let{element:r,selection:i}=n;if(!i||!this.handle)return;let a=this.getStretchedBox(i,this.handle,e,t);i.outline=a,r?.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Tr(a.width,a.height,r),r?.dispatchEvent(new CustomEvent(`selection-move`,{bubbles:!0,composed:!0}))}endStretch(e,t,n,r){let{element:i,selection:a}=n,o=this.handle;if(this.handle=void 0,!a||!o)return;let s=!!a.outline||!this.isAtPress(r),c=this.getStretchedBox(a,o,e,t),l=c.x===a.x&&c.y===a.y&&c.width===a.width&&c.height===a.height;a.outline=void 0,s&&!l&&ka(n,c),N(i),O(i)}getStretchedBox({x:e,y:t,width:n,height:r},{horizontal:i,vertical:a},o,s){let c=e+n,l=t+r;return i===`right`?c=Math.max(o,e+1):i===`left`&&(e=Math.min(o,c-1)),a===`bottom`?l=Math.max(s,t+1):a===`top`&&(t=Math.min(s,l-1)),{x:e,y:t,width:c-e,height:l-t}}isAtPress(e){return Xa(this.pressPosition,e)}onScreen(e,t,{magnifierSize:n},r){return r??{x:e*n,y:t*n}}hit({magnifierSize:e,selection:t},n){if(t)return Ga(Ua(t,e),n)}getEndPosition(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width-1,e)),y:Math.max(0,Math.min(n.height-1,t))}:{x:e,y:t}}};function Qa({x:e,y:t,width:n,height:r}){return{x:e+n-1,y:t+r-1}}function $a({x:e,y:t},{width:n,height:r},i){let a=e+n>i.width?e-n:e,o=t+r>i.height?i.height-r:t;return{x:Math.max(0,Math.min(a,i.width-n)),y:Math.max(0,o)}}var eo=class extends Za{onFinish(e){return this.corners=void 0,super.onFinish(e)}onCancel(e){return this.corners=void 0,super.onCancel(e)}beginArea(e,t){this.corners=[{x:e,y:t}]}dragArea(e,t,n){let r=this.getPath(n);if(!r)return;let i=this.getCorner(e,t,n),a=to(r,i);a&&ba(a,i,n),M(r[0],i,n.element,!0)}endArea(e,t,n){let r=this.getPath(n);if(this.corners=void 0,r)return to(r,this.getCorner(e,t,n)),ga(r)}getMenuPointAfterArea({selection:e}){return e?Qa(e):void 0}getPath({canvas:e}){let t=this.corners?.[0];return t&&(!e||t.x>=0&&t.y>=0&&t.x<e.width&&t.y<e.height)?this.corners:void 0}getCorner(e,t,{canvas:n}){return n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:{x:e,y:t}}};function to(e,t){let n=e[e.length-1];if(t.x!==n.x||t.y!==n.y)return e.push(t),n}var no=class extends Pi{onPointerHover(e,t,{canvas:n,element:r,eraserSize:i,colors:a}){if(!n)return;let o=e>0&&e<n.width&&t>0&&t<n.height,[s,c,l]=this.getFillRectArgs(e,t,i),u=o?{x:s,y:c,size:l,color:a.secondary}:void 0;r?.dispatchEvent(new CustomEvent(`tool-cursor`,{detail:u,bubbles:!0,composed:!0}))}getFillRectArgs(e,t,n){let r=Math.floor(n/2);return[e-r,t-r,n,n]}getStroke(e,t,{eraserSize:n}){return Bi(e,t,{type:`square`,size:n})}paint(e,{stroke:t,fill:n},r){let{context:i}=r;i&&(t.key===`primary`?(i.fillStyle=n.value,Ai(e,i)):io(e,vr(n.value,r),vr(t.value,r),i))}},ro=64;function io(e,t,n,r){let i=new Map;for(let t of ao(e,r.canvas)){let e=Math.floor(t.y/ro),n=i.get(e);n?n.push(t):i.set(e,[t])}for(let e of i.values())oo(e,t,n,r)}function ao(e,{width:t,height:n}){return e.flatMap(e=>{let r=Math.max(e.x,0),i=Math.min(e.x+e.width,t),a=Math.min(e.y+e.height,n),o=[];for(let t=Math.max(e.y,0);t<a&&r<i;t++)o.push({x:r,y:t,width:i-r,height:1});return o})}function oo(e,t,n,r){let i=Math.min(...e.map(({x:e})=>e)),a=Math.min(...e.map(({y:e})=>e)),o=Math.max(...e.map(e=>e.x+e.width))-i,s=Math.max(...e.map(({y:e})=>e))+1-a,c=r.getImageData(i,a,o,s),{data:l}=c;for(let r of e)for(let e=r.x;e<r.x+r.width;e++){let s=4*((r.y-a)*o+(e-i)),c=t(e,r.y);if(l[s]===c.r&&l[s+1]===c.g&&l[s+2]===c.b){let{r:t,g:i,b:a}=n(e,r.y);l[s]=t,l[s+1]=i,l[s+2]=a}}r.putImageData(c,i,a)}function so(e){return((e+3)%8+8)%8<4}function co(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=new Map,s=(e,t)=>{let n=`${e},${t}`;o.has(n)?o.delete(n):o.set(n,{x:e,y:t})};for(let e=n;e<r;e++)so(e)&&(s(e,i),s(e,a));for(let e=i;e<=a;e++)so(e)&&s(r,e);let[c,l]=[i+2,a-1];for(let e=Math.min(c,l+1);e<=Math.max(l,c-1);e++)so(e)&&s(n,e);return[...o.values()]}function lo(e,t,n,r){if(!n||!r)return;j(r);let i=Math.min(e.x,t.x),a=Math.min(e.y,t.y),o=Math.abs(t.x-e.x)+1,s=Math.abs(t.y-e.y)+1,c=Math.max(s,2),l=[{x:i,y:a,width:o,height:1},{x:i,y:a+s-1,width:o,height:1},{x:i,y:a,width:1,height:c},{x:i+o-1,y:a,width:1,height:c}].map(e=>({...e,data:n.getImageData(e.x,e.y,e.width,e.height).data}));for(let n of co(e,t)){let e=l.find(({x:e,y:t,width:r,height:i})=>uo(n,e,t,r,i)),{width:t,height:i}=r.canvas;if(e&&uo(n,0,0,t,i)){let t=4*(n.x-e.x+(n.y-e.y)*e.width),[i,a,o]=e.data.slice(t,t+3);pa(r,`rgb(${255-i} ${255-a} ${255-o})`),r.fillRect(n.x,n.y,1,1)}}}function uo({x:e,y:t},n,r,i,a){return e>=n&&t>=r&&e<n+i&&t<r+a}function fo(e){e.view.textToolbar=e.text.showToolbar&&e.text.active}var po={width:343,height:51},mo=55;function ho({x:e,y:t},n){let{width:r,height:i}=po;return n.x<e+r&&e<n.x+n.width&&n.y<t+i&&t<n.y+n.height}function go(e,t){let n={x:e.x,y:Math.max(0,e.y)};return ho(n,t)?{x:n.x,y:t.y-mo}:n}var _o={x:79,y:45};function vo({x:e,y:t},n){return e+po.width<=0||e>=n.width||t>=n.height}function yo(e,t,n){let r={x:t.x+_o.x,y:t.y+_o.y},i=e.fontsWindow;e.fontsWindow=go(i&&!vo(i,n)?i:r,{x:t.x+(e.x??0),y:t.y+(e.y??0),width:e.width??0,height:e.height??0})}function bo(e,t,n,r,i){let a=i??{x:0,y:0,...r},[o,s]=To(e.x,Math.max(a.x,t.x),n.width,wo(a.x+a.width,r.width)),[c,l]=To(e.y,Math.max(a.y,t.y),n.height,xo(r,a));return{x:o,y:c,width:s,height:l}}function xo(e,t){let n=t??{x:0,y:0,...e};return wo(n.y+n.height,e.height)}function So({y:e,height:t},n,r,i,a){let o=r*i;if(o<=t)return t;let s=t+Math.ceil((o-t)/i)*i;return e+s<=a?s:r>n&&r>1?void 0:t}function Co(e,t,n){let r=n??{x:0,y:0,...t},i=(e,t,n,r)=>Math.max(t,Math.min(n,r,e));return{x:i(e.x,r.x,r.x+r.width,t.width-1),y:i(e.y,r.y,r.y+r.height,t.height-1)}}function wo(e,t){return e>=t?t+1:e}function To(e,t,n,r){let i=Math.min(e,t),a=Math.max(Math.abs(t-e),n);return[i,Math.min(a,r-i)]}function F(e){let{active:t,x:n,y:r,width:i,height:a}=e;if(t&&n!==void 0&&r!==void 0&&i!==void 0&&a!==void 0)return{x:n,y:r,width:i,height:a}}function Eo(e,t){return e<t+3}function Do({width:e,height:t},n,r,i){let a=!Eo(e,n)&&t>=r,o=i!==void 0&&i.width>=1&&i.height>=8;return a||o}function Oo(e,t,n,r){let i=r??{x:0,y:0,...n},a=(e,t,n,r)=>Math.abs(Math.max(n,Math.min(n+r-1,t))-e);return{width:a(e.x,t.x,i.x,i.width),height:a(e.y,t.y,i.y,i.height)}}function ko({y:e,height:t},n,r){return Math.max(t,Math.floor((r-e)/n)*n)}function Ao(e,t,n){let{x:r,y:i,width:a,height:o}=e,s=Math.floor(n.x/t),c=Math.floor(n.y/t);return s>=r&&s<r+a&&c>=i&&c<i+o?void 0:Ga(Ua(e,t),n)}function jo(e){return Wa(e)?`default`:Ka(e)}function Mo(e,t,n){return{...e,x:Io(e.x,e.width,t.x,n.x,n.x+n.width),y:Io(e.y,e.height,t.y,n.y,n.y+n.height)}}var No=3;function Po(e,{horizontal:t,vertical:n},r,i,a,o){let[s,c]=Lo(e.x,e.width,t,r.x,i.width,[a.x,Fo(a.x+a.width,o.width)]),[l,u]=Lo(e.y,e.height,n,r.y,i.height,[a.y,Fo(a.y+a.height,o.height)]);return{x:s,y:l,width:c,height:u}}function Fo(e,t){return e<t?e-No:t}function Io(e,t,n,r,i){let a=e+n;return n>0?Math.min(a,Math.max(e,i-t)):n<0?Math.max(a,Math.min(e,r)):e}function Lo(e,t,n,r,i,[a,o]){if(n===`left`||n===`top`){let n=e+t,o=Math.max(e+r,Math.min(e,a)),s=Math.min(o,n-i);return[s,n-s]}if(n===`right`||n===`bottom`){let n=Math.min(t+r,Math.max(t,o-e));return[e,Math.max(n,i)]}return[e,t]}function Ro(e){let t=`"`;for(let n of e){let e=n.codePointAt(0)??0;t+=e===0?`�`:e<=31||e===127?`\\${e.toString(16)} `:n===`"`||n===`\\`?`\\${n}`:n}return`${t}"`}var zo=1e3,Bo={ascent:.9,descent:.2};function Vo(e){return Math.round(e*4/3)+3}function Ho(e,t,n){let r=t+n;if(Number.isNaN(r)||r<.01)return Math.max(1,Math.floor(e));let i=r=>Math.round(t*r)+Math.round(n*r)<=e,a=Math.floor(e/(t+n))+1;for(;a>1&&!i(a)&&a-1<a;)a--;return Math.max(1,a)}function Uo({font:e,bold:t,italic:n},r){return`${n?`italic `:``}${t?`bold `:``}${r}px ${Ro(e)}`}function Wo(e,t){e.font=Uo(t,zo);let n=e.measureText(``),r=(n.fontBoundingBoxAscent??Bo.ascent*zo)/zo,i=(n.fontBoundingBoxDescent??Bo.descent*zo)/zo,a=Vo(t.size),o=Ho(a,r,i);return{font:Uo(t,o),pixels:o,pitch:a,baseline:Math.round(r*o)}}var Go={a:64,b:14,c:27,d:35,e:100,f:20,g:14,h:42,i:63,j:3,k:6,l:35,m:20,n:56,o:56,p:17,q:4,r:49,s:56,t:71,u:31,v:10,w:18,x:3,y:18,z:2," ":166};function Ko(e,t){e.font=Wo(e,t).font;let n=Object.entries(Go).reduce((t,[n,r])=>t+e.measureText(n).width*r,0);return Math.round(n/1e3)}function qo(e,t){return{width:5*Ko(e,t),height:Wo(e,t).pitch}}function Jo({element:e}){return e?.scrollPosition??{x:0,y:0}}function Yo(e){let{canvas:t,element:n}=e,r={width:t?.width??0,height:t?.height??0},i=n?.viewSize;if(!i)return{x:0,y:0,...r};let a=Jo(e),[o,s]=Xo(a.x,i.width,r.width),[c,l]=Xo(a.y,i.height,r.height);return{x:o,y:c,width:s,height:l}}function Xo(e,t,n){let r=Math.max(0,e-3),i=Math.min(n,e+t-3);return[r,Math.max(0,i-r)]}var Zo=class{onPointerDown(e,t,n,r,i){let a=F(n.text),o=a&&this.hitFrame(a,e,t,n,i);a&&o?this.boxDrag={handle:o,press:{x:e,y:t},box:a}:(this.press={x:e,y:t},M(this.press,this.press,n.element))}onPointerMove(e,t,n){if(this.boxDrag){this.dragBox(e,t,n);return}let{canvas:r,context:i,element:a,previewContext:o}=n;if(!this.press||!r)return;let s=Yo(n),c=Co({x:e,y:t},r,s);lo(this.press,c,i,o),M(this.press,c,a)}onPointerUp(e,t,n){if(this.boxDrag)return this.dragBox(e,t,n),this.boxDrag=void 0,!1;let{canvas:r,element:i,previewContext:a,text:o}=n;j(a);let s=this.press;if(this.press=void 0,!s||!r||!a)return;let c=Yo(n),l=bo(s,{x:e,y:t},qo(a,o),r,c),u=Oo(s,{x:e,y:t},r,c);Object.assign(o,l,{active:!0,reach:u}),this.made={width:l.width,height:l.height};let d=r.getBoundingClientRect();yo(o,{x:d.left,y:d.top},{width:globalThis.innerWidth,height:globalThis.innerHeight}),fo(n),O(i)}onDragCancel({element:e,previewContext:t,text:n}){return this.boxDrag?(Object.assign(n,this.boxDrag.box),this.boxDrag=void 0,O(e),!0):(this.press=void 0,j(t),N(e),!0)}keepsDragOnOtherButton(){return!!this.boxDrag}getCursor(e,t,n,r){let i=F(n.text),a=this.boxDrag?.handle??(i&&this.hitFrame(i,e,t,n,r));return a&&jo(a)}hitFrame(e,t,n,{magnifierSize:r},i){return Ao(e,r,i??{x:t*r,y:n*r})}dragBox(e,t,n){let{element:r,text:i}=n,a=this.boxDrag;if(!a)return;let o={x:e-a.press.x,y:t-a.press.y},s=Yo(n),{width:c=a.box.width,height:l=a.box.height}=i,u=Wa(a.handle)?Mo({...a.box,width:c,height:l},o,s):Po(a.box,a.handle,o,this.made??a.box,s,n.canvas??s);Object.assign(i,u),O(r)}onFinish({element:e}){return e?.endText?.(),!1}};function Qo({element:e}){return e?.isPointerHeld??!1}function $o(e,t,n,r){let i=Math.min(n.width,Math.floor(t.width/r)),a=Math.min(n.height,Math.floor(t.height/r));return{x:es(e.x,i,n.width),y:es(e.y,a,n.height),width:i,height:a}}function es(e,t,n){return Math.max(0,Math.min(n-t,e-Math.floor(t/2)))}function ts(e){return{x:e.x+1,y:e.y+1}}function ns(e,t){let n=e.magnifierSize;e.magnifierSize=t,yn(e,n),t!==1&&(e.previousMagnifierSize=t)}function rs({element:e},t){e?.dispatchEvent(new CustomEvent(`scroll-picture`,{detail:t,bubbles:!0,composed:!0}))}function is(e){let t=e.magnifierSize;e.magnifierSize=1,yn(e,t),e.previousMagnifierSize=4,rs(e,{x:0,y:0})}var as=class{onPointerHover(e,t,n){os(n,Qo(n)?void 0:this.getFrame({x:e,y:t},n))}onPointerDown(e,t,n){if(os(n,void 0),n.magnifierSize!==1){ns(n,1),O(n.element);return}let r=this.getFrame({x:e,y:t},n);r&&(rs(n,ts(r)),ns(n,n.previousMagnifierSize),O(n.element))}onPointerUp(e,t,n){this.chooseToolBefore(n)}onDragCancel(e){return e.tool.instance===this&&this.chooseToolBefore(e),!0}chooseToolBefore(e){e.tool=e.previousEditingTool,O(e.element)}getFrame(e,{canvas:t,element:n,magnifierSize:r,previousMagnifierSize:i}){let a=n?.viewSize;if(!t||!a||r!==1)return;let{width:o,height:s}=t;return e.x>=0&&e.x<o&&e.y>=0&&e.y<s?$o(e,a,{width:o,height:s},i):void 0}};function os({element:e},t){e?.dispatchEvent(new CustomEvent(`magnifier-frame`,{detail:t??null,bubbles:!0,composed:!0}))}var ss={tooltip:`Free-Form Select`,helpText:`Selects a free-form part of the picture to move, copy, or edit.`,imagePosition:`0 0`,instance:new eo,cursor:`crosshair`},cs={tooltip:`Select`,helpText:`Selects a rectangular part of the picture to move, copy, or edit.`,imagePosition:`-16px 0`,instance:new Za,cursor:`crosshair`},ls={tooltip:`Eraser/Color Eraser`,helpText:`Erases a portion of the picture, using the selected eraser shape.`,imagePosition:`-32px 0`,instance:new no,cursor:`none`,size:`eraser`},us={tooltip:`Fill With Color`,helpText:`Fills an area with the current drawing color.`,imagePosition:`-48px 0`,instance:new zi},ds={tooltip:`Pick Color`,helpText:`Picks up a color from the picture for drawing.`,imagePosition:`-64px 0`,instance:new $n},fs={tooltip:`Magnifier`,helpText:`Changes the magnification.`,imagePosition:`-80px 0`,instance:new as,cursor:`zoom-in`},ps={tooltip:`Pencil`,helpText:`Draws a free-form line one pixel wide.`,imagePosition:`-96px 0`,instance:new Fi,size:`pencil`},ms={tooltip:`Brush`,helpText:`Draws using a brush with the selected shape and size.`,imagePosition:`-112px 0`,instance:new Gi,size:`brush`},hs={tooltip:`Airbrush`,helpText:`Draws using an airbrush of the selected size.`,imagePosition:`-128px 0`,instance:new Qn,size:`airbrush`},gs={tooltip:`Text`,helpText:`Inserts text into the picture.`,imagePosition:`-144px 0`,instance:new Zo,cursor:`crosshair`},_s={tooltip:`Line`,helpText:`Draws a straight line with the selected line width.`,imagePosition:`-160px 0`,instance:new oa,size:`line-width`},vs={tooltip:`Curve`,helpText:`Draws a curved line with the selected line width.`,imagePosition:`-176px 0`,instance:new ea,size:`line-width`},ys={tooltip:`Rectangle`,helpText:`Draws a rectangle with the selected fill style.`,imagePosition:`-192px 0`,instance:new ra,size:`line-width`},bs={tooltip:`Polygon`,helpText:`Draws a polygon with the selected fill style.`,imagePosition:`-208px 0`,instance:new Zr,size:`line-width`},xs={tooltip:`Ellipse`,helpText:`Draws an ellipse with the selected fill style.`,imagePosition:`-224px 0`,instance:new ia,size:`line-width`},Ss={tooltip:`Rounded Rectangle`,helpText:`Draws a rounded rectangle with the selected fill style.`,imagePosition:`-240px 0`,instance:new aa,size:`line-width`},Cs=[ss,cs,ls,us,ds,fs,ps,ms,hs,gs,_s,vs,ys,bs,xs,Ss];function ws(e){return![ss,cs,gs,ds,fs].includes(e)}var I={lineWidth:1,colors:{...er},blackAndWhite:!1,palette:[...tr],selectedPaletteIndex:0,previewColor:null,drawOpaque:!0,pencilSize:1,eraserSize:8,magnifierSize:1,previousMagnifierSize:4,showGrid:!1,brush:{type:`circle`,size:4},airbrushSize:9,fillStyle:{stroke:!0,fill:!1},tool:ps,previousEditingTool:ps,shiftKey:!1,ctrlKey:!1,selection:null,view:{statusBar:!0,textToolbar:!1,thumbnail:vn(),...Hn()},document:{title:`untitled`,dirty:!1},text:{active:!1,font:`Arial`,size:12,showToolbar:!0,bold:!1,italic:!1,underline:!1},element:null,previewCanvas:null,previewContext:null,canvas:null,context:null,history:null};function Ts(e=document){let t={capture:!0},n=()=>{e.removeEventListener(`contextmenu`,r,t),e.removeEventListener(`pointerdown`,n,t)},r=e=>{e.preventDefault(),n()};e.addEventListener(`contextmenu`,r,t),e.addEventListener(`pointerdown`,n,t)}var Es=new Set([`pointerdown`,`pointerup`,`mousedown`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`]),Ds=2;function Os(e){return(e.own?ks(e):void 0)||(e.cancelled&&!Es.has(e.type)?`pass`:`swallow`)}function ks({type:e,button:t,buttons:n,cancelled:r}){if(e===`pointerup`)return r?`finish`:`place`;if(e===`lostpointercapture`)return r?`swallow`:`finish`;if(e===`pointermove`&&n===0||e===`pointercancel`)return`finish`;if(e===`pointermove`)return r?t===Ds?`swallow`:void 0:t===0?`place-held`:t===Ds?`cancel`:`follow`}function As({type:e,fromPointer:t,elapsed:n}){return[`click`,`auxclick`,`contextmenu`].includes(e)&&t&&n<100}function js({x:e,y:t},n){return{x:Math.min(Math.max(e,0),n.width-1),y:Math.min(Math.max(t,0),n.height-1)}}var Ms={above:2,height:49},Ns=`paint-tool, paint-inset-container, paint-color-picker, paint-color-switcher`,Ps=58;function Fs(e){let t=[...e.shadowRoot?.children??[]].find(e=>e.tagName===`DIV`)?.getBoundingClientRect()??new DOMRect,n=t=>e.shadowRoot?.querySelector(`paint-tool-bar.color-box.${t}`)?.getBoundingClientRect(),r=n(`bottom`)?.top??t.bottom-Ms.height,i=e=>({corner:{x:e,y:t.top},room:t.height}),a=e=>({corner:{x:t.left,y:e},room:t.width});return{left:i(t.left),right:i(t.right-Ps),bottom:a(r-Ms.above),top:a(n(`top`)?.top??t.top)}}function Is(e,t){return t.docked?Fs(e)[t.side].room:0}function Ls(e,t){let n=e.drawingContext.view[xn(t)];return zn(t,n,Is(e,n),zs())}function Rs(e,t){let n=Ls(e,t);return n.docked?n.offset:0}function zs(){return{width:innerWidth,height:innerHeight}}var Bs=!1;function Vs(e,t,n){let r=Ls(e,t);if(n.button!==0||n.pointerType===`touch`||!r.docked)return;let{corner:i}=Fs(e)[r.side],a=En(r.side,i,r.offset),o={x:n.clientX-a.x,y:n.clientY-a.y};!Hs(n)&&On(t,o)&&Us(e,t,n)}function Hs(e){return e.composedPath().some(e=>e instanceof Element&&e.matches(Ns))}function Us(e,t,n){if(n.preventDefault(),n.stopPropagation(),Bs)return;Bs=!0,Ts();let r=Fs(e),i={bar:t,docks:r,place:Ls(e,t),pointer:js({x:n.clientX,y:n.clientY},zs())},a=document.createElement(`paint-bar-outline`);e.shadowRoot?.append(a),e.setPointerCapture?.(n.pointerId);let o=i.pointer,s=!1,c=!0,l,u=()=>{c&&(l=An(i,o,s),a.box=l.box,a.thin=l.docks)},d=e=>e instanceof PointerEvent&&e.pointerId===n.pointerId,f=()=>{e.hasPointerCapture?.(n.pointerId)&&e.releasePointerCapture(n.pointerId)},p=()=>{c=!1,a.remove(),f()},m=()=>{p(),Bs=!1;for(let e of Gs)globalThis.removeEventListener(e,te,!0);globalThis.removeEventListener(`keydown`,ne,!0),globalThis.removeEventListener(`keyup`,ne,!0),globalThis.removeEventListener(`blur`,m),document.removeEventListener(`visibilitychange`,m),Ws()},ee=()=>{if(c){let n=Mn(r,l);e.drawingContext.view[xn(t)]=zn(t,n,n.docked?r[n.side].room:0,zs()),Un(e.drawingContext.view),O(e)}p()},te=e=>{let t=e instanceof PointerEvent?e:void 0,n=Os({type:e.type,button:t?.button??e.button??-1,buttons:t?.buttons??0,own:d(e),cancelled:!c});n!==`pass`&&(e.stopImmediatePropagation(),e.preventDefault()),n===`place`?(ee(),m()):n===`place-held`?ee():n===`finish`?m():n===`cancel`?p():n===`follow`&&t&&(o=js({x:t.clientX,y:t.clientY},zs()),u())},ne=e=>{e.type===`keydown`&&(e.stopImmediatePropagation(),e.preventDefault()),e.key===`Escape`&&e.type===`keydown`?p():e.key===`Control`&&(s=e.type===`keydown`,u())};for(let e of Gs)globalThis.addEventListener(e,te,!0);globalThis.addEventListener(`keydown`,ne,!0),globalThis.addEventListener(`keyup`,ne,!0),globalThis.addEventListener(`blur`,m),document.addEventListener(`visibilitychange`,m),u()}function Ws(){let e=[`click`,`auxclick`,`contextmenu`],t=performance.now(),n=e=>{let{detail:n=0,pointerId:r=-1}=e;As({type:e.type,fromPointer:n>0||r>0,elapsed:performance.now()-t})&&(e.stopImmediatePropagation(),e.preventDefault())},r=()=>{clearTimeout(i);for(let t of e)globalThis.removeEventListener(t,n,!0);globalThis.removeEventListener(`pointerdown`,r,!0),globalThis.removeEventListener(`keydown`,r,!0)},i=setTimeout(r,100);for(let t of e)globalThis.addEventListener(t,n,!0);globalThis.addEventListener(`pointerdown`,r,!0),globalThis.addEventListener(`keydown`,r,!0)}var Gs=[`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`pointerover`,`pointerout`,`pointerenter`,`pointerleave`,`gotpointercapture`,`lostpointercapture`,`mousedown`,`mousemove`,`mouseup`,`click`,`auxclick`,`dblclick`,`contextmenu`],Ks=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.bar=`toolBox`,this.resize=()=>this.requestUpdate()}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),globalThis.addEventListener(`resize`,this.resize)}disconnectedCallback(){super.disconnectedCallback(),globalThis.removeEventListener(`resize`,this.resize)}onPointerDown(e){e.composedPath().some(e=>e instanceof Element&&e.matches(`paint-window-title-bar-button`))||Hs(e)||(e.button===0?Us(this.getHost(),this.bar,e):e.stopPropagation())}getHost(){return this.getRootNode().host}hide(){Wn(this.drawingContext,this.bar,!1),O(this)}render(){let e=Ls(this.getHost(),this.bar),t=e.docked?{x:0,y:0}:e,{width:n,height:r}=Dn({...t,...wn[this.bar]});return g`
      <paint-window
        caption="${this.bar===`toolBox`?`Tools`:`Colors`}"
        tool
        bar
        close
        style="${E({transform:`translate(${t.x}px, ${t.y}px)`,width:`${n}px`,height:`${r}px`})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @contextmenu="${e=>e.preventDefault()}"
        @close="${this.hide}"
      >
        <div class="content">
          ${this.bar===`toolBox`?g`<paint-tool-box
                  .drawingContext="${this.drawingContext}"
                ></paint-tool-box>`:g`<paint-color-box
                  .drawingContext="${this.drawingContext}"
                ></paint-color-box>`}
        </div>
      </paint-window>
    `}};C([b({type:Object})],Ks.prototype,`drawingContext`,void 0),C([b()],Ks.prototype,`bar`,void 0),Ks=C([y(`paint-dialog-floating-bar`)],Ks);function qs({key:e,code:t}){return/^[a-z]$/i.test(e)?e.toLowerCase():/^Key([A-Z])$/.exec(t)?.[1].toLowerCase()}var Js={group:`stretch`,unit:`%`,smallest:1,largest:500,notANumber:`Please enter an integer.`},Ys={group:`skew`,unit:`Degrees`,smallest:0,largest:89,notANumber:`Please enter a positive integer.`},Xs=[{...Ys,name:`skewHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`o`,choice:`Skew horizontally`,label:`Skew horizontally, in degrees`},{...Ys,name:`skewVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`e`,choice:`Skew vertically`,label:`Skew vertically, in degrees`},{...Js,name:`stretchVertical`,horizontal:!1,caption:`Vertical:`,mnemonic:`V`,choice:`Stretch vertically`,label:`Stretch vertically, in percent`},{...Js,name:`stretchHorizontal`,horizontal:!0,caption:`Horizontal:`,mnemonic:`H`,choice:`Stretch horizontally`,label:`Stretch horizontally, in percent`}];function Zs(e,t){if(!/^\s*[+-]?\d+\s*$/.test(t))return e.notANumber;let n=Number(t);return n<e.smallest||n>e.largest?`Please enter an integer between ${e.smallest} and ${e.largest}.`:t.trim().startsWith(`-`)?e.notANumber:void 0}function Qs(e){let t=qs(e);return Xs.find(({mnemonic:e})=>e.toLowerCase()===t)}var $s={x:27,y:78},ec=class extends v{constructor(...e){super(...e),this.stretchHorizontal=!0,this.skewHorizontal=!0,this.values={stretchHorizontal:`100`,stretchVertical:`100`,skewHorizontal:`0`,skewVertical:`0`},this.showsMessage=!1,this.keyDownListener=e=>this.onKeyDown(e)}static get styles(){return o`
      ${cn}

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

      /* Measured in Windows 95 Paint: the dialog's font is 8 points high. */
      .content {
        position: relative;
        width: 378px;
        height: 245px;
        font-size: 8pt;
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

      input[type='text'] {
        width: 66px;
        height: 23px;
        padding: 0 3px;
        font: inherit;
        color: black;
        background-color: white;
        border: 1px solid var(--button-dark);
        border-right-color: var(--button-light);
        border-bottom-color: var(--button-light);
        box-shadow:
          inset 1px 1px var(--button-darker),
          inset -1px -1px var(--button-face);
        outline: none;
      }

      /*
       * A press on a disabled field lands on the dialog's face, which leaves
       * the focus where it is (measured in Windows 95 Paint: a click on the
       * disabled field of Vertical left the focus on Horizontal).
       */
      input[type='text']:disabled {
        color: var(--button-dark);
        background-color: var(--button-face);
        pointer-events: none;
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
    `}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0)}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.placeWindow(),this.radios?.[0]?.focus()})}render(){return g`<paint-window
      caption="Stretch and Skew"
      help
      close
      @mousedown="${Tt}"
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
    </paint-window>`}renderRow(e,t){let n=Xs.find(n=>n.group===e&&n.horizontal===t),r=this.isHorizontal(e)===t;return g`
      ${an({name:e,caption:n.caption,mnemonic:n.mnemonic,checked:r,className:n.name,label:n.choice,onChange:()=>this.choose(e,t)})}
      <input
        type="text"
        class="${n.name}"
        name="${n.name}"
        aria-label="${n.label}"
        .value="${this.values[n.name]}"
        ?disabled="${!r}"
        @input="${e=>this.setValue(n.name,e.target.value)}"
      />
      <span class="unit ${n.name}">${n.unit}</span>
    `}isHorizontal(e){return e===`stretch`?this.stretchHorizontal:this.skewHorizontal}choose(e,t){e===`stretch`?this.stretchHorizontal=t:this.skewHorizontal=t}setValue(e,t){this.values={...this.values,[e]:t}}placeWindow(){let e=this.getRootNode().querySelector?.(`paint-menu-bar`);if(!this.window||!e)return;let t=this.getBoundingClientRect(),n=e.getBoundingClientRect();this.window.position={x:n.left-t.left+$s.x,y:n.bottom-t.top+$s.y},this.window.moveWindow()}onKeyDown(e){this.showsMessage||jt(e,this.shadowRoot,{ok:()=>void this.onOk(),cancel:()=>this.onCancel()})||this.chooseByMnemonic(e,e.composedPath()[0])}chooseByMnemonic(e,t){let n=t instanceof HTMLInputElement&&t.type===`text`;if(e.ctrlKey||e.metaKey||n&&!e.altKey)return;let r=Qs(e);r&&(e.preventDefault(),this.choose(r.group,r.horizontal),this.updateComplete.then(()=>this.shadowRoot?.querySelectorAll(`input[name="${r.group}"]`)[+!r.horizontal]?.focus()))}async onOk(){if(this.showsMessage)return;for(let e of Xs){let t=Zs(e,this.values[e.name]);if(t){this.showsMessage=!0,await $e(t,`warning`,`Paint`),this.showsMessage=!1,this.focusField(e.name);return}}let e=e=>Number(this.values[e]);this.dispatchEvent(new CustomEvent(`close`,{detail:{stretchHorizontal:this.stretchHorizontal,percent:e(this.stretchHorizontal?`stretchHorizontal`:`stretchVertical`),skewHorizontal:this.skewHorizontal,degrees:e(this.skewHorizontal?`skewHorizontal`:`skewVertical`)}}))}focusField(e){let t=this.shadowRoot?.querySelector(`input[name="${e}"]`);t&&!t.disabled&&(t.focus(),t.select())}onCancel(){this.dispatchEvent(new CustomEvent(`close`))}};C([x()],ec.prototype,`stretchHorizontal`,void 0),C([x()],ec.prototype,`skewHorizontal`,void 0),C([x()],ec.prototype,`values`,void 0),C([S(`paint-window`)],ec.prototype,`window`,void 0),C([Ye(`input[type="radio"]`)],ec.prototype,`radios`,void 0),ec=C([y(`paint-dialog-stretch-skew`)],ec);var tc=[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72],nc=[`Arial`,`Verdana`,`Tahoma`,`Trebuchet MS`,`Times New Roman`,`Georgia`,`Garamond`,`Courier New`,`Brush Script MT`],rc;async function ic(){return rc||Promise.resolve([...nc])}function ac(){return!rc&&`queryLocalFonts`in window&&(rc=oc(),!0)}async function oc(){let e=[];for await(let t of await window.queryLocalFonts())e.push(t.family);return e.filter((t,n)=>e.indexOf(t)===n)}function sc(e){if(e===``)return{keep:!0};let t=/^\s*([+-]?)(\d+)/.exec(e),n=t?Number(t[2]):0;if(n===0)return{invalid:!0};let r=Math.min(n,2**53-1);return{size:t?.[1]===`-`?1:r}}var cc;function lc(e){cc=e}function L({text:e}){return e?.active?cc:void 0}var uc=`M0,0h7v1H0zM1,1h3v3H1zM5,1h3v3H5zM1,4h6v1H1zM1,5h3v3H1zM5,5h3v3H5zM0,8h7v1H0z`,dc=`M4,0h5v1H4zM5,1h2v1H5zM4,2h2v2H4zM3,4h2v2H3zM2,6h2v2H2zM0,8h5v1H0z`,fc=`M0,0h3v1H0zM5,0h2v1H5zM1,1h2v4H1zM5,1h2v4H5zM1,5h6v1H1zM2,6h5v1H2zM1,8h6v1H1z`,R=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.fonts=[],this.active=!1,this.heldOver=!1,this.pressElsewhere=e=>{let t=this.sizeField;if(!t||e.composedPath().includes(t))return;let n=t.takeText();n!==void 0&&!this.commitSize(n)&&(e.preventDefault(),e.stopImmediatePropagation())},this.fontSizes=tc.map(String)}static get styles(){return o`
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
    `}async firstUpdated(e){super.firstUpdated(e),this.placeWindow(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.addEventListener(`close`,()=>{this.drawingContext.text.showToolbar=!1,fo(this.drawingContext),O(this)}),this.addEventListener(`focusin`,()=>this.active=!0),this.renderRoot.addEventListener(`focusin`,()=>L(this.drawingContext)?.takeKeysToFontsWindow()),this.addEventListener(`focusout`,()=>{setTimeout(()=>this.active=this.matches(`:focus-within`))}),await this.loadFonts()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.window&&(this.drawingContext.text.fontsWindow={...this.window.position})}focus(){this.updateComplete.then(()=>this.fontList?.focus())}placeWindow(){let{window:e}=this,t=this.drawingContext.text.fontsWindow;e&&t&&(e.position={...t},e.moveWindow())}onKeyDown(e){if(!(e.ctrlKey||e.metaKey||e.altKey)&&e.key!==`Delete`&&e.stopPropagation(),e.key===`Tab`){e.preventDefault();let{fontList:t}=this;(t&&e.composedPath().includes(t)?this.sizeField:this.fontList)?.focus()}else e.key===`Escape`&&(e.preventDefault(),this.drawingContext.element?.shadowRoot?.querySelector(`paint-text-area`)?.discardTextBox())}activate(e){e.composedPath().some(e=>e instanceof HTMLElement&&(e.localName===`paint-combo-box`||e.classList.contains(`style`)))||(e.preventDefault(),this.fontList?.focus())}updateFont(e){this.drawingContext.text.font=e,O(this)}updateSize(e){this.drawingContext.text.size=e,O(this)}commitSize(e){if(!this.drawingContext.text.active)return!0;if(w())return!1;let t=sc(e);return`size`in t?(this.typedSize={text:e,size:t.size},this.updateSize(t.size),!0):`keep`in t?(this.sizeField?.reset(),!0):($e(`The font size must be a numeric value.`,`warning`,`Paint`).then(()=>{this.sizeField?.reset(),L(this.drawingContext)?.selectAllWithoutKeys()}),!1)}getSizeText(){let{size:e}=this.drawingContext.text,t=this.typedSize;return t?.size===e?t.text:String(e)}press(e,t){e.preventDefault(),e.button===0&&(e.currentTarget.setPointerCapture?.(e.pointerId),this.held=t,this.heldOver=!0,this.fontList?.focus())}moveHeld(e){if(this.held){let{left:t,right:n,top:r,bottom:i}=e.currentTarget.getBoundingClientRect(),{clientX:a,clientY:o}=e;this.heldOver=a>=t&&a<n&&o>=r&&o<i}}release(e){this.held===e&&(this.heldOver&&(this.drawingContext.text[e]=!this.drawingContext.text[e],O(this)),this.held=void 0)}render(){if(!this.drawingContext.view.textToolbar)return g``;let{font:e}=this.drawingContext.text;return g`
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
          ${this.renderStyle(`bold`,8,uc)}
          ${this.renderStyle(`italic`,9,dc)}
          ${this.renderStyle(`underline`,7,fc)}
        </div>
      </paint-window>
    `}renderStyle(e,t,n){let r=this.held===e&&this.heldOver;return g`<div
      class="style ${e} ${this.drawingContext.text[e]&&!r?`on`:``} ${r?`pressed`:``}"
      @pointerdown="${t=>this.press(t,e)}"
      @pointermove="${this.moveHeld}"
      @pointerup="${()=>this.release(e)}"
      @pointercancel="${()=>this.held=void 0}"
    >
      <svg viewBox="0 0 ${t} 9" width="${t}" height="9">
        <path d="${n}" />
      </svg>
    </div>`}async onFontListPress(){ac()&&await this.loadFonts()}async loadFonts(){let e=await ic().catch(()=>[]);e.length>0&&(this.fonts=[...e].sort((e,t)=>e.localeCompare(t)))}};C([b({type:Object})],R.prototype,`drawingContext`,void 0),C([x()],R.prototype,`fonts`,void 0),C([x()],R.prototype,`active`,void 0),C([x()],R.prototype,`held`,void 0),C([x()],R.prototype,`heldOver`,void 0),C([x()],R.prototype,`typedSize`,void 0),C([S(`paint-window`)],R.prototype,`window`,void 0),C([S(`paint-combo-box.font-list`)],R.prototype,`fontList`,void 0),C([S(`paint-combo-box.font-sizes`)],R.prototype,`sizeField`,void 0),R=C([y(`paint-dialog-text-toolbar`)],R);var pc={width:120,height:120},mc={width:64,height:64},hc=4,gc=19,_c={x:9,y:9};function vc({width:e,height:t}){return{width:e-12,height:t-12-16}}function yc(e,t,n){let[r,i,a]=bc(e.x,t.width,n.width),[o,s,c]=bc(e.y,t.height,n.height);return{source:{x:r,y:o,width:a,height:c},target:{x:i,y:s}}}function bc(e,t,n){let r=t<=n?0:xc(e,t,n),i=Math.max(0,r),a=i-r;return[i,a,Math.min(t-i,n-a)]}function xc(e,t,n){return Math.min(e>0?e:-3,t-n)}function Sc(e,t,n){return e&&!Cc(e,n)?{...e}:{x:t.x+_c.x,y:t.y+_c.y,...pc}}function Cc({x:e,y:t,width:n,height:r},i){return e+n<=0||t+r<=0||e>=i.width||t>=i.height}function wc(e,t){let n=Math.floor(e.x),r=Math.floor(e.y);if(n<0||r<0||n>=t.width||r>=t.height)return;let[i,a]=[n<hc,n>=t.width-hc],[o,s]=[r<hc,r>=t.height-hc];if(!i&&!a&&!o&&!s)return;let c=e=>e?hc:gc,l=(e,t,n)=>Dc(e,t,c(n));return{horizontal:Tc[l(n,t.width,i||a)],vertical:Ec[l(r,t.height,o||s)]}}var Tc={start:`left`,middle:`middle`,end:`right`},Ec={start:`top`,middle:`middle`,end:`bottom`};function Dc(e,t,n){return e<n?`start`:e>=t-n?`end`:`middle`}function Oc(e,{horizontal:t,vertical:n},r){let[i,a]=kc(e.x,e.width,t,r.x,mc.width),[o,s]=kc(e.y,e.height,n,r.y,mc.height);return{x:i,y:o,width:a,height:s}}function kc(e,t,n,r,i){if(n===`left`||n===`top`){let n=Math.max(i,t-r);return[e+t-n,n]}return n===`right`||n===`bottom`?[e,Math.max(i,t+r)]:[e,t]}function Ac(e){let{tool:t,selection:n}=e;return t!==cs&&t!==ss||!Qo(e)||!!n}var jc=class{canExecute({magnifierSize:e}){return e!==1}isChecked(e){return gn(e)}execute(e){_n(e,!gn(e)),O(e.element)}},Mc=[{caption:`Thumbnail`,helpText:`Shows or hides the thumbnail.`,instance:new jc}],Nc=Ut(class extends Wt{constructor(){super(...arguments),this.key=_}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(Vt(e),this.key=t),n}});function Pc(e=document){let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}var Fc=class extends v{static get styles(){return o`
      :host {
        display: contents;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=I,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e),this.pointerDownListener=e=>this.onPointerDown(e),this.resizeListener=()=>this.close(),this.addEventListener(`action-executed`,()=>this.close()),this.addEventListener(`contextmenu`,e=>e.preventDefault())}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.keyDownListener,!0),window.addEventListener(`pointerdown`,this.pointerDownListener,!0),window.addEventListener(`resize`,this.resizeListener)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0),window.removeEventListener(`pointerdown`,this.pointerDownListener,!0),window.removeEventListener(`resize`,this.resizeListener)}willUpdate(e){e.has(`position`)&&(this.place=this.position)}render(){let e=this.place;if(!e)return g``;let t=g`<paint-menu
      hideShortcuts
      .label="${this.label}"
      .entries="${this.entries}"
      .drawingContext="${this.drawingContext}"
      style="${E({position:`fixed`,left:`${e.x}px`,top:`${e.y}px`})}"
    ></paint-menu>`;return g`${Nc(this.position,t)}`}updated(e){this.keepOnScreen(),e.has(`position`)&&this.position&&this.takeFocus()}async takeFocus(){let{menu:e}=this;await e?.updateComplete,e?.isConnected&&(this.previousFocus=Pc(),e.takeFocus())}restoreFocus(){let e=this.previousFocus;this.previousFocus=null,this.menu?.matches(`:focus-within`)&&e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}async keepOnScreen(){let{menu:e}=this;await e?.updateComplete;let{position:t,place:n}=this;if(!e?.isConnected||!t||!n)return;let{width:r,height:i}=e.getBoundingClientRect(),a=$a(t,{width:r,height:i},{width:window.innerWidth,height:window.innerHeight});(a.x!==n.x||a.y!==n.y)&&(this.place=a)}onKeyDown(e){this.position&&this.menu&&(e.preventDefault(),e.stopImmediatePropagation(),this.menu.handleKey(e)&&this.close())}onPointerDown(e){this.position&&this.menu&&!e.composedPath().includes(this.menu)&&this.close()}close(){this.position&&(this.restoreFocus(),this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`close-context-menu`,{bubbles:!0,composed:!0})))}};C([b({attribute:!1})],Fc.prototype,`entries`,void 0),C([b({attribute:!1})],Fc.prototype,`drawingContext`,void 0),C([b()],Fc.prototype,`label`,void 0),C([b({attribute:!1})],Fc.prototype,`position`,void 0),C([x()],Fc.prototype,`place`,void 0),C([S(`paint-menu`)],Fc.prototype,`menu`,void 0),Fc=C([y(`paint-context-menu`)],Fc);var z=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.active=!1,this.size={...pc},this.cursor=``,this.frame=0,this.face=``,this.colorScheme=globalThis.matchMedia?.(`(prefers-color-scheme: dark)`),this.readFace=()=>{this.face=getComputedStyle(this).getPropertyValue(`--button-face`)},this.pressElsewhere=e=>{let{window:t}=this;t&&!e.composedPath().includes(t)&&(this.active=!1)}}static get styles(){return o`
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
       * the top and the left, white and silver at the bottom and the right,
       * which cover the corners they share with the others.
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
          inset -2px -2px var(--button-face),
          inset 2px 2px var(--button-darker);
      }

      /* One pixel of the picture on whole pixels of the screen, never blurred. */
      canvas {
        display: block;
        image-rendering: pixelated;
      }
    `}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.readFace(),this.colorScheme?.addEventListener(`change`,this.readFace),this.frame=requestAnimationFrame(()=>this.draw())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.pressElsewhere,{capture:!0}),this.colorScheme?.removeEventListener(`change`,this.readFace),cancelAnimationFrame(this.frame),this.keepPlace()}firstUpdated(e){super.firstUpdated(e),this.place(Sc(this.drawingContext.view.thumbnailWindow,this.getPicturePlace(),{width:globalThis.innerWidth,height:globalThis.innerHeight}))}getPicturePlace(){let e=this.drawingContext.element?.shadowRoot?.querySelector(`.scroll-container`)?.getBoundingClientRect();return{x:(e?.left??0)+3,y:(e?.top??0)+3}}place({x:e,y:t,width:n,height:r}){this.window&&(this.window.position={x:e,y:t}),this.size={width:n,height:r},this.requestUpdate()}keepPlace(){let e=this.window?.position;e&&this.size.width>0&&(this.drawingContext.view.thumbnailWindow={...e,...this.size})}draw(){this.frame=requestAnimationFrame(()=>this.draw());let{view:e}=this,t=e?.getContext(`2d`),{canvas:n,previewCanvas:r}=this.drawingContext;if(!e||!t||!n)return;let{source:i,target:a}=yc(Jo(this.drawingContext),{width:n.width,height:n.height},{width:e.width,height:e.height});t.fillStyle=this.face,t.fillRect(0,0,e.width,e.height);let o=Ac(this.drawingContext)?[n,r]:[n];for(let e of o)e&&t.drawImage(e,i.x,i.y,i.width,i.height,a.x,a.y,i.width,i.height)}hide(){_n(this.drawingContext,!1),O(this)}getPointInWindow({clientX:e,clientY:t}){let n=this.window?.getBoundingClientRect();return{x:e-(n?.left??0),y:t-(n?.top??0)}}onPointerDown(e){if(this.active=!0,e.button!==0){e.stopPropagation();return}let t=wc(this.getPointInWindow(e),this.size);t&&this.window&&(e.preventDefault(),this.window.setPointerCapture?.(e.pointerId),this.resize={handle:t,start:{x:e.clientX,y:e.clientY},box:{...this.window.position,...this.size}})}onPointerMove(e){let{resize:t}=this;if(t){this.place(Oc(t.box,t.handle,{x:e.clientX-t.start.x,y:e.clientY-t.start.y}));return}let n=wc(this.getPointInWindow(e),this.size);this.cursor=n?Ka(n):``}endResize(){this.resize&&(this.resize=void 0,this.keepPlace())}onContextMenu(e){e.preventDefault();let{edge:t}=this;t&&e.composedPath().includes(t)&&(this.menuPosition={x:e.clientX,y:e.clientY})}render(){let{width:e,height:t}=this.size,n=vc(this.size),r=this.window?.position;return g`
      <paint-window
        caption="Thumbnail"
        tool
        sizable
        close
        ?inactive="${!this.active}"
        style="${E({transform:r&&`translate(${r.x}px, ${r.y}px)`,width:`${e}px`,height:`${t}px`,cursor:this.cursor})}"
        @pointerdown="${{handleEvent:e=>this.onPointerDown(e),capture:!0}}"
        @pointermove="${this.onPointerMove}"
        @pointerup="${this.endResize}"
        @lostpointercapture="${this.endResize}"
        @contextmenu="${this.onContextMenu}"
        @close="${this.hide}"
      >
        <div
          class="content"
          style="${E({width:`${n.width+4}px`,height:`${n.height+5}px`})}"
        >
          <div class="edge">
            <canvas width="${n.width}" height="${n.height}"></canvas>
          </div>
        </div>
      </paint-window>
      <paint-context-menu
        label="Thumbnail"
        .entries="${Mc}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>
    `}};C([b({type:Object})],z.prototype,`drawingContext`,void 0),C([x()],z.prototype,`active`,void 0),C([x()],z.prototype,`size`,void 0),C([x()],z.prototype,`cursor`,void 0),C([x()],z.prototype,`menuPosition`,void 0),C([S(`paint-window`)],z.prototype,`window`,void 0),C([S(`canvas`)],z.prototype,`view`,void 0),C([S(`.edge`)],z.prototype,`edge`,void 0),z=C([y(`paint-dialog-thumbnail`)],z);var Ic={y:`yes`,n:`no`};function Lc(e,t){if(t===`ok`||e.ctrlKey||e.metaKey)return;let n=qs(e);return n?Ic[n]:void 0}var B=class extends v{constructor(...e){super(...e),this.prompt=``,this.title=``,this.icon=null,this.layout=`ok`,this.closeDisabled=!1,this.previousFocus=null,this.keyDownListener=e=>this.onKeyDown(e)}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.previousFocus=Pc(),window.addEventListener(`keydown`,this.keyDownListener,!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this.keyDownListener,!0)}firstUpdated(e){super.firstUpdated(e),requestAnimationFrame(()=>{this.window?.center(),this.shadowRoot?.querySelector(`paint-button`)?.focus()})}onKeyDown(e){e.key===`Escape`?(e.preventDefault(),e.stopImmediatePropagation(),this.layout!==`yes-no`&&this.onClose(this.layout===`ok`?`ok`:`cancel`)):this.answerByLetter(e)?(e.preventDefault(),e.stopImmediatePropagation()):e.key===`Tab`&&(e.preventDefault(),e.stopImmediatePropagation(),this.focusNextButton(e.shiftKey?-1:1))}answerByLetter(e){let t=Lc(e,this.layout);return t&&this.onClose(t),!!t}focusNextButton(e){Ot([...this.shadowRoot?.querySelectorAll(`paint-button`)??[]],this.shadowRoot?.activeElement,e)?.focus()}onWindowClose(e){e.stopPropagation(),this.closeDisabled||this.onClose()}render(){return g`
      <paint-window
        caption="${this.title}"
        close
        ?closeDisabled="${this.closeDisabled}"
        style="${E(this.width?{width:`${this.width}px`,"max-width":`none`}:{})}"
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `}getIcon(){return this.icon===`warning`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`:this.icon===`question`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`:this.icon===`error`?g` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`:g``}getDialogLayout(){if(this.layout===`ok`)return g` <paint-button
        @click="${()=>this.onClose(`ok`)}"
        tabindex="0"
        >OK
      </paint-button>`;let e=g`
      <paint-button @click="${()=>this.onClose(`yes`)}" tabindex="0"
        >${It(`Yes`,`Y`)}
      </paint-button>
      <paint-button @click="${()=>this.onClose(`no`)}" tabindex="0"
        >${It(`No`,`N`)}
      </paint-button>
    `;if(this.layout===`yes-no`)return e;if(this.layout===`yes-no-cancel`)return g`
        ${e}
        <paint-button @click="${()=>this.onClose(`cancel`)}" tabindex="0"
          >Cancel
        </paint-button>
      `;throw Error(`Unsupported Layout.`)}onClose(e){let t=this.previousFocus;this.dispatchEvent(new CustomEvent(`close`,{detail:e})),t instanceof HTMLElement&&t.isConnected&&t.focus()}};C([b({type:String})],B.prototype,`prompt`,void 0),C([b({type:String})],B.prototype,`title`,void 0),C([b({type:String})],B.prototype,`icon`,void 0),C([b({type:String})],B.prototype,`layout`,void 0),C([b({type:Boolean})],B.prototype,`closeDisabled`,void 0),C([b({type:Number})],B.prototype,`width`,void 0),C([S(`paint-window`)],B.prototype,`window`,void 0),B=C([y(`paint-dialog-message-box`)],B);var Rc={"common-ok":`Uses what is set in this dialog.`,"common-cancel":`Leaves everything as it was before the dialog opened.`,"common-group":`These choices are explained one by one: use the question mark in the title bar on the one you want to know about.`,"attributes-width":`Sets how wide the picture is, in the chosen unit.`,"attributes-height":`Sets how high the picture is, in the chosen unit.`,"attributes-inches":`Shows the width and the height of the picture in inches.`,"attributes-cm":`Shows the width and the height of the picture in centimeters.`,"attributes-pels":`Shows the width and the height of the picture in pixels.`,"attributes-black-and-white":`Makes a picture with only black and white. Colors that are in the picture are turned into black or white.`,"attributes-colors":`Makes a picture that can have colors.`,"attributes-default":`Enters the size of the screen as the width and the height of the picture.`,"stretch-skew-stretch-horizontal":`Makes the picture or the selection wider or narrower: 100 percent keeps its width, 1 to 99 narrow it, 101 to 500 widen it.`,"stretch-skew-stretch-vertical":`Makes the picture or the selection taller or shorter: 100 percent keeps its height, 1 to 99 shorten it, 101 to 500 heighten it.`,"stretch-skew-skew-horizontal":`Slants the picture or the selection sideways by 0 to 89 degrees. With 0 it stays as it is.`,"stretch-skew-skew-vertical":`Slants the picture or the selection up or down by 0 to 89 degrees. With 0 it stays as it is.`,"flip-rotate-flip-horizontal":`Swaps the left and the right side of the picture or the selection.`,"flip-rotate-flip-vertical":`Swaps the top and the bottom of the picture or the selection.`,"flip-rotate-rotate":`Turns the picture or the selection by 90, 180 or 270 degrees, as chosen below.`,"custom-zoom-current":`The zoom the picture is shown at now, in percent.`,"custom-zoom-zoom-to":`The zoom, in percent, the picture is to be shown at.`},zc=250,Bc=296,Vc={minWidth:244,sides:30,lineHeight:15,rest:15,textLeft:20},Hc=2,Uc=10;function Wc(e){if(!e.length)return;let t=Math.min(...e.map(({x:e})=>e)),n=Math.min(...e.map(({y:e})=>e)),r=Math.max(...e.map(({x:e,width:t})=>e+t)),i=Math.max(...e.map(({y:e,height:t})=>e+t));return{x:t,y:n,width:r-t,height:i-n}}function Gc(e,t,n){return e===void 0?void 0:t.find(({elements:t})=>t.some(t=>n(t,e)))}function Kc(e,t,n){let r=[],i=``;return e.forEach(e=>{let a=i?`${i} ${e}`:e;i&&t(a)>n?(r.push(i),i=e):i=a}),r.push(i),r}function qc(e,t){let n=e.split(/\s+/).filter(Boolean).join(` `),r=t(n);return r<=zc?[n]:Kc(n.split(` `),t,r<=Bc?zc:Bc)}function Jc(e){let t=Math.ceil(Math.max(0,...e));return{width:Math.max(Vc.minWidth,t+Vc.sides),height:Vc.rest+Vc.lineHeight*e.length}}function Yc(e,{width:t,height:n},r){let i=t+6,a=n+6,o=e.x-Math.floor(i/2),s=Math.max(Hc,Math.min(o,r.width-Hc-i)),c=e.y+Uc;return{x:s,y:c+a>r.height-Hc?e.y-Uc-a:c}}var Xc=e=>e===`part`||e===`field`;function Zc(e,t){if(t.type===`key`)return tl(e,t.key,t.shiftKey);let{type:n,button:r,target:i}=t;return e===`shown`?n===`press`?{...Zc(`idle`,t),hide:!0}:{state:e,swallow:!1}:e===`held`?n!==`release`||r!==`left`?{state:e,swallow:!1}:{state:i===`help-button`?`question`:`idle`,swallow:!1}:r===`right`?Qc(e,n,i):e===`idle`?{state:n===`press`&&i===`help-button`?`held`:`idle`,swallow:!1}:$c(n,i)}function Qc(e,t,n){let r=e===`question`;return t===`press`?n===`part`&&!r?{state:e,keepFocus:!0,swallow:!1}:{state:e,swallow:r}:n===`part`||r&&n===`field`?{state:e,menu:!0,swallow:!0}:{state:e,swallow:r}}function $c(e,t){return e===`release`||t===`help-button`?{state:`question`,swallow:!0}:t===`close-button`?{state:`idle`,close:!0,swallow:!0}:Xc(t)?{state:`shown`,show:`pressed`,swallow:!0}:{state:`idle`,swallow:!0}}var el=new Set([`Control`,`Shift`,`Alt`,`Meta`]);function tl(e,t,n){return e===`shown`?el.has(t)?{state:e,swallow:!1}:{state:`idle`,hide:!0,swallow:!0}:e===`question`?t===`F1`?{state:`shown`,show:`focused`,swallow:!0}:{state:t===`Escape`?`idle`:`question`,swallow:!0}:t===`F1`&&n?{state:`shown`,show:`focused`,swallow:!0}:{state:e,swallow:!1}}var V=(e,...t)=>({key:e,selectors:t}),H=(e,t)=>V(e,`label:has(> input[value="${t}"])`),nl=(e,t)=>V(e,`.buttons > paint-button:nth-of-type(${t})`),rl=(e,t,n)=>[`svg.${n}`,`label.${t}`,`input.${t}`,`span.unit.${t}`].map(t=>V(e,t)),il={"paint-dialog-attributes":[V(`attributes-width`,`.dimensions > span:nth-of-type(1)`),V(`attributes-width`,`input[name="width"]`),V(`attributes-height`,`.dimensions > span:nth-of-type(2)`),V(`attributes-height`,`input[name="height"]`),H(`attributes-inches`,`inches`),H(`attributes-cm`,`cm`),H(`attributes-pels`,`pels`),H(`attributes-black-and-white`,`black-and-white`),H(`attributes-colors`,`colors`),V(`common-group`,`form > fieldset:nth-of-type(1)`),V(`common-group`,`form > fieldset:nth-of-type(2)`),nl(`common-ok`,1),nl(`common-cancel`,2),nl(`attributes-default`,3)],"paint-dialog-stretch-skew":[...rl(`stretch-skew-stretch-horizontal`,`stretchHorizontal`,`stretch-horizontal`),...rl(`stretch-skew-stretch-vertical`,`stretchVertical`,`stretch-vertical`),...rl(`stretch-skew-skew-horizontal`,`skewHorizontal`,`skew-horizontal`),...rl(`stretch-skew-skew-vertical`,`skewVertical`,`skew-vertical`),V(`common-group`,`.group.stretch`,`.caption.stretch`),V(`common-group`,`.group.skew`,`.caption.skew`),V(`common-ok`,`paint-button.ok`),V(`common-cancel`,`paint-button.cancel`)],"paint-dialog-flip-and-rotate":[H(`flip-rotate-flip-horizontal`,`flip-horizontal`),H(`flip-rotate-flip-vertical`,`flip-vertical`),H(`flip-rotate-rotate`,`rotate`),H(`flip-rotate-rotate`,`90`),H(`flip-rotate-rotate`,`180`),H(`flip-rotate-rotate`,`270`),V(`common-group`,`fieldset`),nl(`common-ok`,1),nl(`common-cancel`,2)],"paint-dialog-custom-zoom":[V(`custom-zoom-current`,`.current-level > span.label`),V(`custom-zoom-current`,`.current-level > span:not(.label)`),...[`1`,`2`,`4`,`6`,`8`].map(e=>H(`custom-zoom-zoom-to`,e)),V(`custom-zoom-zoom-to`,`fieldset`),nl(`common-ok`,1),nl(`common-cancel`,2)]},al,ol=class extends v{static{al=this}constructor(...e){super(...e),this.text=``}static get styles(){return o`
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
        line-height: ${Vc.lineHeight}px;
        /* Inside the black line: the text's first line lies 7 pixels lower. */
        padding: 7px 0 0 ${Vc.textLeft-1}px;
      }

      div.window > div {
        position: static;
      }
    `}render(){let e=this.partBox;if(!e||!this.text)return g``;let t=this.getMeasure(),n=qc(this.text,t),r=Jc(n.map(t)),{x:i,y:a}=Yc(e,r,{width:innerWidth,height:innerHeight}),o=(e,t)=>E({left:`${e}px`,top:`${t}px`,width:`${r.width}px`,height:`${r.height}px`});return g`<div
        class="shadow"
        style="${o(i+6,a+6)}"
      ></div>
      <div class="window" role="tooltip" style="${o(i,a)}">
        ${n.map(e=>g`<div>${e}</div>`)}
      </div>`}getMeasure(){al.canvas??=document.createElement(`canvas`).getContext(`2d`);let e=al.canvas,{fontStyle:t,fontWeight:n,fontSize:r,fontFamily:i}=getComputedStyle(this);return e?(e.font=`${t} ${n} ${r} ${i}`,t=>e.measureText(t).width):e=>e.length*Number.parseFloat(r)*.5}};C([b()],ol.prototype,`text`,void 0),C([b({attribute:!1})],ol.prototype,`partBox`,void 0),ol=al=C([y(`paint-help-window`)],ol);var sl,cl=({left:e,top:t,width:n,height:r})=>({x:e,y:t,width:n,height:r}),ll=({x:e,y:t},n)=>e>=n.left&&e<n.right&&t>=n.top&&t<n.bottom,ul=sl=class extends v{static get styles(){return o`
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
    `}constructor(){super(),this.helpState=`idle`,this.wasInactive=!1,this.focusBeforeMenu=null,this.menuEntries=[{caption:`What's This?`,mnemonic:`W`,helpText:``,instance:{execute:()=>{this.menuPart&&this.show(this.menuPart)}}}],this.addEventListener(`set-help-text`,e=>e.stopPropagation())}render(){let e=this.helpState===`question`,t=this.menuPosition?void 0:this.pointer;return g`${e?g`<div
              class="${t?`catcher over-window`:`catcher`}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${e=>e.preventDefault()}"
            ></div>`:``}
      ${e&&t?this.renderPointer(t):``}
      <paint-help-window
        .text="${this.shown?Rc[this.shown.key]:``}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`}renderPointer({x:e,y:t}){return g`<svg
      class="pointer"
      style="${E({left:`${Math.floor(e)}px`,top:`${Math.floor(t)}px`})}"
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
    </svg>`}getDialogRoot(){let e=this.window?.getRootNode();return e instanceof ShadowRoot?e:void 0}isInFront(){let e=this.getDialogRoot()?.host,t=[...e?.parentNode?.children??[]].filter(e=>!(e instanceof sl));return!!e&&t[t.length-1]===e}getHit({x:e,y:t}){let n=this.getDialogRoot(),r=(n?.host.getRootNode())?.elementsFromPoint(e,t).find(e=>!(e instanceof sl));if(n&&r===n.host)return Dt([...n.querySelectorAll(`input:disabled`)],{x:e,y:t},e=>cl(e.getBoundingClientRect()))??n.elementsFromPoint(e,t).find(e=>n.contains(e))}getPartOf(e){let t=this.getDialogRoot();if(!t||!e)return;let n=Gc(e,(il[t.host.localName]??[]).map(({key:e,selectors:n})=>({key:e,elements:n.map(e=>t.querySelector(e)).filter(e=>!!e)})),(e,t)=>e.contains(t)),r=n&&Wc(n.elements.map(e=>cl(e.getBoundingClientRect())));return n&&r?{key:n.key,box:r}:void 0}getTarget(e){let t=this.getHit(e),n=this.window?.shadowRoot;if(!t)return`outside`;if(n?.host===t){let t=n.elementsFromPoint(e.x,e.y).find(e=>n.contains(e));return t?.closest(`paint-window-title-bar-button[help]`)?`help-button`:t?.closest(`paint-window-title-bar-button[close]`)?`close-button`:t?.closest(`div.title-bar`)?`title-bar`:`face`}return this.getPartOf(t)?t instanceof HTMLInputElement&&t.type===`text`&&!t.disabled?`field`:`part`:`face`}handle(e,t){let n=Zc(this.helpState,e),{state:r}=n;if(n.hide&&this.hide(),n.close&&this.window?.onClose(),n.show){let e=this.getPartOf(n.show===`focused`?Pc():t&&this.getHit(t));e?this.show(e):r=`idle`}return n.menu&&t&&(this.menuPart=this.getPartOf(this.getHit(t)),this.menuPosition=this.menuPart?{...t}:void 0,this.focusBeforeMenu=Pc()),this.setHelpState(r,t),n}setHelpState(e,t){this.helpState=e,(this.window?.shadowRoot?.querySelector(`paint-window-title-bar-button[help]`))?.toggleAttribute(`pressed`,e===`question`),this.movePointer(t)}movePointer(e){let t=this.window?.getBoundingClientRect();this.pointer=this.helpState===`question`&&e&&t&&ll(e,t)?e:void 0}show(e){this.window&&!this.shown&&(this.wasInactive=this.window.inactive,this.window.inactive=!0),this.shown=e,this.helpState=`shown`}hide(){this.shown&&this.window&&(this.window.inactive=this.wasInactive),this.shown=void 0}get isMenuOpen(){return!!this.menuPosition}get state(){return this.helpState}hasFocus(){let e=Pc(),t=this.window?.getRootNode();return!!e&&t instanceof ShadowRoot&&t.contains(e)}onCatcherDown(e){e.preventDefault(),(e.button===0||e.button===2)&&this.handle({type:`press`,button:e.button===0?`left`:`right`,target:this.getTarget(dl(e))},dl(e))}onCatcherUp(e){(e.button===0||e.button===2)&&this.handle({type:`release`,button:e.button===0?`left`:`right`,target:this.getTarget(dl(e))},dl(e))}onCatcherMove(e){this.movePointer(dl(e))}handleMenuKey(e){return(this.renderRoot.querySelector(`paint-context-menu`)?.shadowRoot?.querySelector(`paint-menu`))?.handleKey(e)&&this.onMenuClosed(),{state:this.helpState,swallow:!0}}onMenuClosed(){if(!this.menuPosition)return;this.menuPosition=void 0,this.menuPart=void 0,this.setHelpState(this.shown?`shown`:`idle`);let e=this.focusBeforeMenu;this.focusBeforeMenu=null,e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})}};C([x()],ul.prototype,`helpState`,void 0),C([x()],ul.prototype,`pointer`,void 0),C([x()],ul.prototype,`shown`,void 0),C([x()],ul.prototype,`menuPosition`,void 0),ul=sl=C([y(`paint-window-help`)],ul);var dl=({clientX:e,clientY:t})=>({x:e,y:t}),fl=({button:e})=>({0:`left`,2:`right`})[e],pl=[],ml=()=>{let e=pl[pl.length-1];return e?.isInFront()?e:void 0};function hl(e){let t=document.createElement(`paint-window-help`);t.window=e,(document.querySelector(`paint-app`)?.shadowRoot??document.body).appendChild(t),pl.push(t)}function gl(e){let t=pl.findIndex(t=>t.window===e);t>=0&&(pl[t].remove(),pl.splice(t,1))}addEventListener(`keydown`,e=>{let t=ml();t&&(t.state!==`idle`||t.isMenuOpen||t.hasFocus())&&(t.isMenuOpen?t.handleMenuKey(e):t.handle({type:`key`,key:e.key,shiftKey:e.shiftKey})).swallow&&(e.preventDefault(),e.stopImmediatePropagation())},!0);var _l=(e,t)=>{let n=ml(),r=fl(e);if(!n||!r||n.isMenuOpen||n.state===`question`)return;let i=dl(e),a=n.handle({type:t,button:r,target:n.getTarget(i)},i);(a.keepFocus||a.state===`held`)&&e.preventDefault()};addEventListener(`pointerdown`,e=>_l(e,`press`),!0),addEventListener(`pointerup`,e=>_l(e,`release`),!0),addEventListener(`contextmenu`,e=>{let t=ml();t?.state!==`question`&&t?.getTarget(dl(e))===`part`&&e.preventDefault()},!0);var vl=class extends v{static get styles(){return o`
      :host {
        border: 1px solid var(--button-face);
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
       * they share with the upper and the left one.
       */
      :host([tool]) {
        border: 0;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face);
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
        font-size: 9px;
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
    `}constructor(){super(),this.caption=``,this.help=!1,this.close=!1,this.closeDisabled=!1,this.inactive=!1,this.position={x:100,y:50},this.mousePosition=null,this.pointerMoveListener=this.onPointerMove.bind(this),this.pointerUpListener=this.onPointerUp.bind(this),document.addEventListener(`pointermove`,this.pointerMoveListener),document.addEventListener(`pointerup`,this.pointerUpListener),this.moveWindow()}render(){return g`
      <div class="wrapper">
        <div class="title-bar" @pointerdown="${this.onPointerDown}">
          <span class="title">${this.caption}</span>
          ${this.help?g`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`:``}
          ${this.close?g`<paint-window-title-bar-button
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
    `}connectedCallback(){super.connectedCallback(),this.hasAttribute(`help`)&&hl(this),this.hasAttribute(`tool`)||(this.hasAttribute(`role`)||this.setAttribute(`role`,`dialog`),this.setAttribute(`aria-modal`,`true`))}updated(e){super.updated(e),e.has(`caption`)&&this.hasAttribute(`role`)&&this.setAttribute(`aria-label`,this.caption)}disconnectedCallback(){super.disconnectedCallback(),gl(this),document.removeEventListener(`pointermove`,this.pointerMoveListener),document.removeEventListener(`pointerup`,this.pointerUpListener)}onPointerDown({clientX:e,clientY:t}){this.mousePosition={clientX:e,clientY:t}}onPointerMove({clientX:e,clientY:t}){if(this.mousePosition){({x:e,y:t}=js({x:e,y:t},{width:innerWidth,height:innerHeight}));let n=e-this.mousePosition.clientX,r=t-this.mousePosition.clientY;this.position.x=this.position.x+n,this.position.y=this.position.y+r,this.mousePosition={clientX:e,clientY:t},this.moveWindow()}}onPointerUp(){this.mousePosition=null}center(){let{width:e,height:t}=this.getBoundingClientRect();this.position={x:Math.round((innerWidth-e)/2),y:Math.round((innerHeight-t)/2)},this.moveWindow()}moveWindow(){this.style.transform=`translate(${this.position.x}px, ${this.position.y}px)`}onClose(){this.closeDisabled||this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}};C([b({type:String})],vl.prototype,`caption`,void 0),C([b({type:Boolean})],vl.prototype,`help`,void 0),C([b({type:Boolean})],vl.prototype,`close`,void 0),C([b({type:Boolean})],vl.prototype,`closeDisabled`,void 0),C([b({type:Boolean,reflect:!0})],vl.prototype,`inactive`,void 0),vl=C([y(`paint-window`)],vl);var yl=`M0,1h2v1h1v1h2V2h1V1h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0V1z`,bl=class extends v{static get styles(){return o`
      /*
       * Measured in Windows 95 Paint, on the question-mark button and the
       * close button of a dialog: a white line above and left, a black one
       * below and right that covers the corners they share, and a grey
       * line inside it below and right.
       */
      :host {
        box-sizing: border-box;
        width: 16px;
        height: 14px;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark);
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
       * above and left and one of button face below and right that covers
       * theirs.
       */
      :host(:active:hover),
      :host([pressed]) {
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-darker),
          inset -2px -2px var(--button-face),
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
          inset -2px -2px var(--button-dark);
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
       * the corners they share with the upper and the left one.
       */
      :host([small]),
      :host([small]:active:hover) {
        width: 13px;
        height: 11px;
        padding: 0;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-light),
          inset -2px -2px var(--button-dark);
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
    `}constructor(){super(),this.help=!1,this.close=!1,this.small=!1,this.disabled=!1,this.pressed=!1,this.addEventListener(`pointerdown`,e=>{e.stopPropagation(),this.disabled&&e.preventDefault()})}render(){return g` <div class="wrapper">${this.getButton()}</div> `}getButton(){if(this.help)return g`
        <svg viewBox="0 0 6 9" width="6" height="9">
          <path d="M0,1h1V0h4v1h1v2H5v1H4v2H2V4h1V3h1V1H2v2H0V1z" />
          <path d="M2,7h2v2H2V7z" />
        </svg>
      `;if(this.close&&this.small)return g`
        <svg viewBox="0 0 6 5" width="6" height="5">
          <path
            d="M0,0h2v1h2V0h2v1H5v1H4v1h1v1h1v1H4V4H2v1H0V4h1V3h1V2H1V1H0V0z"
          />
        </svg>
      `;if(this.close&&this.disabled)return g`
        <svg viewBox="0 0 9 10" width="9" height="10">
          <path class="shadow" transform="translate(1 1)" d="${yl}" />
          <path d="${yl}" />
        </svg>
      `;if(this.close)return g`
        <svg viewBox="0 0 8 9" width="8" height="9">
          <path d="${yl}" />
        </svg>
      `}};C([b({type:Boolean})],bl.prototype,`help`,void 0),C([b({type:Boolean})],bl.prototype,`close`,void 0),C([b({type:Boolean,reflect:!0})],bl.prototype,`small`,void 0),C([b({type:Boolean,reflect:!0})],bl.prototype,`disabled`,void 0),C([b({type:Boolean,reflect:!0})],bl.prototype,`pressed`,void 0),bl=C([y(`paint-window-title-bar-button`)],bl);var xl=typeof navigator<`u`&&navigator.userAgent.toLowerCase().indexOf(`firefox`)>0;function Sl(e,t,n,r){e.addEventListener?e.addEventListener(t,n,r):e.attachEvent&&e.attachEvent(`on${t}`,n)}function Cl(e,t,n,r){e&&(e.removeEventListener?e.removeEventListener(t,n,r):e.detachEvent&&e.detachEvent(`on${t}`,n))}function wl(e,t){let n=t.slice(0,t.length-1),r=[];for(let t=0;t<n.length;t++)r.push(e[n[t].toLowerCase()]);return r}function Tl(e){typeof e!=`string`&&(e=``),e=e.replace(/\s/g,``);let t=e.split(`,`),n=t.lastIndexOf(``);for(;n>=0;)t[n-1]+=`,`,t.splice(n,1),n=t.lastIndexOf(``);return t}function El(e,t){let n=e.length>=t.length?e:t,r=e.length>=t.length?t:e,i=!0;for(let e=0;e<n.length;e++)r.indexOf(n[e])===-1&&(i=!1);return i}function Dl(e,t,n){let r=e.keyCode||e.which||e.charCode;if(r&&e.code&&/^Numpad/.test(e.code))return e.code===`NumpadEnter`&&`num_enter`in t?t.num_enter:r;if(e.key){let r=e.key.toLowerCase();if(r in t)return t[r];if(r in n)return n[r];if(/^[0-9]$/.test(e.key))return e.key.charCodeAt(0);if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)}return e.code&&/^Key[A-Z]$/.test(e.code)&&(r=e.code.charCodeAt(3)),r}var Ol={backspace:8,"⌫":8,tab:9,clear:12,enter:13,"↩":13,return:13,esc:27,escape:27,space:32,left:37,up:38,right:39,down:40,arrowup:38,arrowdown:40,arrowleft:37,arrowright:39,del:46,delete:46,ins:45,insert:45,home:36,end:35,pageup:33,pagedown:34,capslock:20,num_0:96,num_1:97,num_2:98,num_3:99,num_4:100,num_5:101,num_6:102,num_7:103,num_8:104,num_9:105,num_multiply:106,num_add:107,num_enter:108,num_subtract:109,num_decimal:110,num_divide:111,"⇪":20,",":188,".":190,"/":191,"`":192,"-":xl?173:189,"=":xl?61:187,";":xl?59:186,"'":222,"{":219,"}":221,"[":219,"]":221,"\\":220},U={"⇧":16,shift:16,"⌥":18,alt:18,option:18,"⌃":17,ctrl:17,control:17,"⌘":91,cmd:91,meta:91,command:91},kl={16:`shiftKey`,18:`altKey`,17:`ctrlKey`,91:`metaKey`,shiftKey:16,ctrlKey:17,altKey:18,metaKey:91},W={16:!1,18:!1,17:!1,91:!1},G={};for(let e=1;e<20;e++)Ol[`f${e}`]=111+e;var K=[],Al=new Map,jl=new WeakMap,Ml=null,Nl=null,Pl=null,Fl=`all`,q=new Map,J=e=>Ol[e.toLowerCase()]||U[e.toLowerCase()]||e.toUpperCase().charCodeAt(0),Il=e=>Object.keys(Ol).find(t=>Ol[t]===e),Ll=e=>Object.keys(U).find(t=>U[t]===e),Rl=e=>{Fl=e||`all`},zl=()=>Fl||`all`,Bl=()=>K.slice(0),Vl=()=>K.map(e=>Il(e)||Ll(e)||String.fromCharCode(e)),Hl=()=>{let e=[];return Object.keys(G).forEach(t=>{G[t].forEach(({key:t,scope:n,mods:r,shortcut:i,splitKey:a})=>{e.push({scope:n,shortcut:i,mods:r,keys:t.split(a).map(e=>J(e))})})}),e},Ul=e=>{let t=e.composedPath&&e.composedPath()[0]||e.target||e.srcElement,{tagName:n}=t,r=!0,i=n===`INPUT`&&![`checkbox`,`radio`,`range`,`button`,`file`,`reset`,`submit`,`color`].includes(t.type);return(t.isContentEditable||(i||n===`TEXTAREA`||n===`SELECT`)&&!t.readOnly)&&(r=!1),r},Wl=e=>(typeof e==`string`&&(e=J(e)),K.indexOf(e)!==-1),Gl=(e,t)=>{let n,r;e||=zl();for(let t in G)if(Object.prototype.hasOwnProperty.call(G,t))for(n=G[t],r=0;r<n.length;)n[r].scope===e?n.splice(r,1).forEach(({element:e})=>eu(e)):r++;zl()===e&&Rl(t||`all`)};function Kl(){Al.clear()}function ql(e){let t=jl.get(e);if(t!==void 0)return t;let n=e.code,r=n?Al.get(n):void 0,i=r===void 0?Dl(e,Ol,U):r;return jl.set(e,i),i}function Jl(e){let t=ql(e);e.key&&e.key.toLowerCase()===`capslock`&&(t=J(e.key));let n=K.indexOf(t);if(n>=0&&K.splice(n,1),e.key&&e.key.toLowerCase()===`meta`?(K.splice(0,K.length),Kl()):e.code&&Al.delete(e.code),(t===93||t===224)&&(t=91),t in W){W[t]=!1;for(let e in U)U[e]===t&&(Y[e]=!1)}}var Yl=(e,...t)=>{if(e===void 0)Object.keys(G).forEach(e=>{Array.isArray(G[e])&&G[e].forEach(e=>Xl(e)),delete G[e]}),eu(null);else if(Array.isArray(e))e.forEach(e=>{e.key&&Xl(e)});else if(typeof e==`object`)e.key&&Xl(e);else if(typeof e==`string`){let[n,r]=t;typeof n==`function`&&(r=n,n=``),Xl({key:e,scope:n,method:r,splitKey:`+`})}},Xl=({key:e,scope:t,method:n,splitKey:r=`+`})=>{Tl(e).forEach(e=>{let i=e.split(r),a=i[i.length-1],o=a===`*`?`*`:J(a);if(!G[o])return;t||=zl();let s=i.map(J),c=[];G[o]=G[o].filter(e=>{let r=(!n||e.method===n)&&e.scope===t&&El(e.key.split(e.splitKey).map(J),s);return r&&c.push(e.element),!r}),c.forEach(e=>eu(e))})};function Zl(e,t,n,r,i,a){if(t.element!==r)return;let o,s=t.mods.length===0&&t.key.split(t.splitKey).length===1&&J(t.key)in W;if(t.scope===n||t.scope===`all`){o=t.mods.length>0;for(let e in a)Object.prototype.hasOwnProperty.call(a,e)&&(!a[e]&&t.mods.indexOf(+e)>-1||a[e]&&t.mods.indexOf(+e)===-1)&&(o=!1);(t.mods.length===0&&(s||!a[16]&&!a[18]&&!a[17]&&!a[91])||o||t.shortcut===`*`)&&(t.keys=[],t.keys=t.keys.concat(i),t.method(e,t)===!1&&(e.preventDefault?e.preventDefault():e.returnValue=!1,e.stopPropagation&&e.stopPropagation(),e.cancelBubble&&=!0))}}function Ql(e,t){let n=G[`*`],r=ql(e);if(e.key&&e.key.toLowerCase()===`capslock`||!(Y.filter||Ul).call(this,e))return;if((r===93||r===224)&&(r=91),e.type===`keydown`&&e.code&&r!==229&&!Al.has(e.code)&&Al.set(e.code,r),K.indexOf(r)===-1&&r!==229&&K.push(r),[`metaKey`,`ctrlKey`,`altKey`,`shiftKey`].forEach(t=>{let n=kl[t];e[t]&&K.indexOf(n)===-1?K.push(n):!e[t]&&K.indexOf(n)>-1?K.splice(K.indexOf(n),1):t===`metaKey`&&e[t]&&(K=K.filter(e=>e in kl||e===r))}),r in W){W[r]=!0;for(let t in U)Object.prototype.hasOwnProperty.call(U,t)&&(Y[t]=e[kl[U[t]]]);if(!n&&!(r in G))return}for(let t in W)Object.prototype.hasOwnProperty.call(W,t)&&(W[t]=e[kl[t]]);e.getModifierState&&(!e.altKey||e.ctrlKey)&&e.getModifierState(`AltGraph`)&&(K.indexOf(17)===-1&&K.push(17),K.indexOf(18)===-1&&K.push(18),W[17]=!0,W[18]=!0);let i=e.type===`keyup`?K.slice():K,a=W;if(e.type===`keyup`){a={};for(let e in W)Object.prototype.hasOwnProperty.call(W,e)&&(a[e]=W[e])}e.type===`keyup`&&r in W&&(i.indexOf(r)===-1&&i.push(r),a[r]=!0),e.type===`keyup`&&Jl(e);let o=zl();if(n)for(let r=0;r<n.length;r++)(e.type===`keydown`&&n[r].keydown||e.type===`keyup`&&n[r].keyup)&&Zl(e,n[r],o,t,i,a);if(!(r in G))return;let s=G[r],c=s.length;for(let n=0;n<c;n++)if((e.type===`keydown`&&s[n].keydown||e.type===`keyup`&&s[n].keyup)&&s[n].key){let r=s[n],{splitKey:c}=r,l=r.key.split(c),u=[];for(let e=0;e<l.length;e++)u.push(J(l[e]));u.sort().join(``)===i.slice().sort().join(``)&&Zl(e,r,o,t,i,a)}}var Y=function e(t,n,r){K=[],Kl();let i=Tl(t),a=[],o=`all`,s=document,c=0,l=!1,u=!0,d=`+`,f=!1,p=!1;if(r===void 0&&typeof n==`function`&&(r=n),Object.prototype.toString.call(n)===`[object Object]`){let e=n;e.scope&&(o=e.scope),e.element&&(s=e.element),e.keyup&&(l=e.keyup),e.keydown!==void 0&&(u=e.keydown),e.capture!==void 0&&(f=e.capture),typeof e.splitKey==`string`&&(d=e.splitKey),e.single===!0&&(p=!0)}for(typeof n==`string`&&(o=n),p&&Yl({key:t,scope:o,splitKey:d});c<i.length;c++){let e=i[c].split(d);a=[],e.length>1&&(a=wl(U,e));let t=e[e.length-1];t=t===`*`?`*`:J(t),t in G||(G[t]=[]),G[t].push({keyup:l,keydown:u,scope:o,mods:a,shortcut:i[c],method:r,key:i[c],splitKey:d,element:s})}if(s!==void 0&&typeof window<`u`){if(!q.has(s)){let e=(e=window.event)=>Ql(e,s),t=(e=window.event)=>{Ql(e,s),Jl(e)};q.set(s,{keydownListener:e,keyupListenr:t,capture:f}),Sl(s,`keydown`,e,f),Sl(s,`keyup`,t,f)}if(!Ml){let t=t=>{if(t.target===window){K=[],Kl();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1}};Ml={listener:t,capture:f},Sl(window,`focus`,t,f),Sl(window,`blur`,t,f)}if(!Nl&&typeof document<`u`){let t=()=>{K=[],Kl();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1},n=t,r=t;document.addEventListener(`fullscreenchange`,n),document.addEventListener(`webkitfullscreenchange`,r),Nl={fullscreen:n,webkit:r}}Pl||(Pl=()=>{K=[],Kl();for(let e in W)W[e]=!1;for(let t in U)e[t]=!1},Sl(window,`afterprint`,Pl))}};function $l(e,t=`all`){let n=K,r={};for(let e in W)r[e]=W[e];let i={};for(let e in U)i[e]=Y[e];let a=Object.values(G).flat(),o=a.find(n=>n.scope===t&&n.shortcut===e)||a.find(e=>e.scope===t&&e.shortcut===`*`),s=e.split(o?o.splitKey:`+`),c=s[s.length-1],l=J(c),u=/^[a-z]$/i.test(c)?`Key${c.toUpperCase()}`:/^[0-9]$/.test(c)?`Digit${c}`:``;try{K=s.map(J);for(let e in W)W[e]=K.indexOf(Number(e))!==-1;for(let e in U)Y[e]=W[U[e]];Object.keys(G).forEach(n=>{G[n].filter(n=>n.scope===t&&(n.shortcut===e||n.shortcut===`*`)).forEach(e=>{if(e&&typeof e.method==`function`){let t;try{t=document.createEvent(`KeyboardEvent`)}catch{t=document.createEvent(`Event`)}t.initKeyboardEvent?t.initKeyboardEvent(`keydown`,!1,!0,window,c,0,W[17],W[18],W[16],W[91]):t.initEvent(`keydown`,!1,!0),Object.defineProperties(t,{key:{value:c},code:{value:u},keyCode:{value:l},which:{value:l},target:{value:e.element},ctrlKey:{value:W[17]},altKey:{value:W[18]},shiftKey:{value:W[16]},metaKey:{value:W[91]}}),e.keys=K.slice(0),e.method(t,e)}})})}finally{K=n;for(let e in W)W[e]=r[e];for(let e in U)Y[e]=i[e]}}function eu(e){let t=Object.values(G).flat(),n=t.findIndex(({element:t})=>t===e);if(t.length<=0||q.size<=0){if(Array.from(q.keys()).forEach(e=>{let{keydownListener:t,keyupListenr:n,capture:r}=q.get(e)||{};t&&n&&(Cl(e,`keyup`,n,r),Cl(e,`keydown`,t,r),q.delete(e))}),q.clear(),Object.keys(G).forEach(e=>delete G[e]),Ml){let{listener:e,capture:t}=Ml;Cl(window,`focus`,e,t),Cl(window,`blur`,e,t),Ml=null}Nl&&typeof document<`u`&&(document.removeEventListener(`fullscreenchange`,Nl.fullscreen),document.removeEventListener(`webkitfullscreenchange`,Nl.webkit),Nl=null),Pl&&=(Cl(window,`afterprint`,Pl),null)}else if(n<0&&e){let{keydownListener:t,keyupListenr:n,capture:r}=q.get(e)||{};t&&n&&(Cl(e,`keyup`,n,r),Cl(e,`keydown`,t,r),q.delete(e))}}var tu={getPressedKeyString:Vl,setScope:Rl,getScope:zl,deleteScope:Gl,getPressedKeyCodes:Bl,getAllKeyCodes:Hl,isPressed:Wl,filter:Ul,trigger:$l,unbind:Yl,keyMap:Ol,modifier:U,modifierMap:kl};for(let e in tu){let t=e;Object.prototype.hasOwnProperty.call(tu,t)&&(Y[t]=tu[t])}if(typeof window<`u`){let e=window.hotkeys;Y.noConflict=t=>(t&&window.hotkeys===Y&&(window.hotkeys=e),Y),window.hotkeys=Y}var nu=2,ru={NumpadAdd:1,NumpadSubtract:-1},iu={"+":1,"-":-1};function au(e){return e.ctrlKey||e.altKey||e.metaKey||cu(e)?0:e.code.startsWith(`Numpad`)?e.shiftKey?0:ru[e.code]??0:iu[e.key]??0}function ou(e,t){let{tool:n,brush:r}=e,i=(e,n=1)=>Math.max(n,e+t);switch(n.size){case`line-width`:return e.lineWidth=i(e.lineWidth),!0;case`pencil`:return e.pencilSize=i(e.pencilSize),!0;case`brush`:return e.brush={...r,size:i(r.size)},!0;case`eraser`:return e.eraserSize=i(e.eraserSize),!0;case`airbrush`:return e.airbrushSize=i(e.airbrushSize,nu),!0;default:return!1}}function su(e){let{tool:t,brush:n}=e;switch(t.size){case`line-width`:return`${e.lineWidth}`;case`pencil`:return`${e.pencilSize}`;case`brush`:return`${n.type} ${n.size}`;case`eraser`:return`${e.eraserSize}`;case`airbrush`:return`${e.airbrushSize}`;default:return``}}function cu(e){let[t]=e.composedPath();return[`INPUT`,`TEXTAREA`,`SELECT`].includes(t?.tagName??``)||t?.isContentEditable===!0}function lu(e){e.magnifierSize!==1&&e.tool.instance instanceof Zo&&(e.tool=ps,e.text.active=!1,fo(e))}function uu(e){let{canvas:t,context:n,history:r,colors:i,palette:a}=e;if(!t||!n)return;let o=n.getImageData(0,0,t.width,t.height);pr(o.data),n.putImageData(o,0,0),e.blackAndWhite=!0,e.palette=gr(a),e.colors={primary:hr(i.primary),secondary:hr(i.secondary)},e.document.dirty=!0,r?.clear(),r?.commit()}function du(e){e.blackAndWhite=!1,e.palette=[...tr]}function fu(e){du(e),e.colors={...er}}function pu(e){e.blackAndWhite=!0,e.palette=[...ar],e.colors={...er}}function X(e){let t=qn(e);t.tool.instance?.onFinish?.(t)&&t.history?.commit()}function mu(e){let t=qn(e);t.tool.instance?.onCancel?.(t)}var hu=(()=>{if(typeof self>`u`)return!1;if(`top`in self&&self!==top)try{top.window.document._=0}catch{return!1}return`showOpenFilePicker`in self})(),gu=hu?Promise.resolve().then(function(){return xu}):Promise.resolve().then(function(){return Eu});async function _u(...e){return(await gu).default(...e)}hu?Promise.resolve().then(function(){return wu}):Promise.resolve().then(function(){return Du});var vu=hu?Promise.resolve().then(function(){return Tu}):Promise.resolve().then(function(){return Ou});async function yu(...e){return(await vu).default(...e)}var bu=async e=>{let t=await e.getFile();return t.handle=e,t},xu={__proto__:null,default:async(e=[{}])=>{Array.isArray(e)||(e=[e]);let t=[];e.forEach((e,n)=>{t[n]={description:e.description||`Files`,accept:{}},e.mimeTypes?e.mimeTypes.map(r=>{t[n].accept[r]=e.extensions||[]}):t[n].accept[`*/*`]=e.extensions||[]});let n=await window.showOpenFilePicker({id:e[0].id,startIn:e[0].startIn,types:t,multiple:e[0].multiple||!1,excludeAcceptAllOption:e[0].excludeAcceptAllOption||!1}),r=await Promise.all(n.map(bu));return e[0].multiple?r:r[0]}};function Su(e){function t(e){if(Object(e)!==e)return Promise.reject(TypeError(e+` is not an object.`));var t=e.done;return Promise.resolve(e.value).then(function(e){return{value:e,done:t}})}return Su=function(e){this.s=e,this.n=e.next},Su.prototype={s:null,n:null,next:function(){return t(this.n.apply(this.s,arguments))},return:function(e){var n=this.s.return;return n===void 0?Promise.resolve({value:e,done:!0}):t(n.apply(this.s,arguments))},throw:function(e){var n=this.s.return;return n===void 0?Promise.reject(e):t(n.apply(this.s,arguments))}},new Su(e)}var Cu=async(e,t,n=e.name,r)=>{let i=[],a=[];var o,s=!1,c=!1;try{for(var l,u=function(e){var t,n,r,i=2;for(typeof Symbol<`u`&&(n=Symbol.asyncIterator,r=Symbol.iterator);i--;){if(n&&(t=e[n])!=null)return t.call(e);if(r&&(t=e[r])!=null)return new Su(t.call(e));n=`@@asyncIterator`,r=`@@iterator`}throw TypeError(`Object is not async iterable`)}(e.values());s=!(l=await u.next()).done;s=!1){let o=l.value,s=`${n}/${o.name}`;o.kind===`file`?a.push(o.getFile().then(t=>(t.directoryHandle=e,t.handle=o,Object.defineProperty(t,"webkitRelativePath",{configurable:!0,enumerable:!0,get:()=>s})))):o.kind!==`directory`||!t||r&&r(o)||i.push(Cu(o,t,s,r))}}catch(e){c=!0,o=e}finally{try{s&&u.return!=null&&await u.return()}finally{if(c)throw o}}return[...(await Promise.all(i)).flat(),...await Promise.all(a)]},wu={__proto__:null,default:async(e={})=>{e.recursive=e.recursive||!1,e.mode=e.mode||`read`;let t=await window.showDirectoryPicker({id:e.id,startIn:e.startIn,mode:e.mode});return(await(await t.values()).next()).done?[t]:Cu(t,e.recursive,void 0,e.skipDirectory)}},Tu={__proto__:null,default:async(e,t=[{}],n=null,r=!1,i=null)=>{Array.isArray(t)||(t=[t]),t[0].fileName=t[0].fileName||`Untitled`;let a=[],o=null;if(e instanceof Blob&&e.type?o=e.type:e.headers&&e.headers.get(`content-type`)&&(o=e.headers.get(`content-type`)),t.forEach((e,t)=>{a[t]={description:e.description||`Files`,accept:{}},e.mimeTypes?(t===0&&o&&e.mimeTypes.push(o),e.mimeTypes.map(n=>{a[t].accept[n]=e.extensions||[]})):o?a[t].accept[o]=e.extensions||[]:a[t].accept[`*/*`]=e.extensions||[]}),n)try{await n.getFile()}catch(e){if(n=null,r)throw e}let s=n||await window.showSaveFilePicker({suggestedName:t[0].fileName,id:t[0].id,startIn:t[0].startIn,types:a,excludeAcceptAllOption:t[0].excludeAcceptAllOption||!1});!n&&i&&i(s);let c=await s.createWritable();return`stream`in e?(await e.stream().pipeTo(c),s):`body`in e?(await e.body.pipeTo(c),s):(await c.write(await e),await c.close(),s)}},Eu={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`;let i=[...e.map(e=>e.mimeTypes||[]),...e.map(e=>e.extensions||[])].join();r.multiple=e[0].multiple||!1,r.accept=i||``,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove(),t(r.multiple?Array.from(r.files):r.files[0])}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},Du={__proto__:null,default:async(e=[{}])=>(Array.isArray(e)||(e=[e]),e[0].recursive=e[0].recursive||!1,new Promise((t,n)=>{let r=document.createElement(`input`);r.type=`file`,r.webkitdirectory=!0,r.style.display=`none`,document.body.append(r),r.addEventListener(`cancel`,()=>{r.remove(),n(new DOMException(`The user aborted a request.`,`AbortError`))}),r.addEventListener(`change`,()=>{r.remove();let n=Array.from(r.files);e[0].recursive?e[0].recursive&&e[0].skipDirectory&&(n=n.filter(t=>t.webkitRelativePath.split(`/`).slice(1,-1).every(t=>!e[0].skipDirectory({name:t,kind:`directory`})))):n=n.filter(e=>e.webkitRelativePath.split(`/`).length===2),t(n)}),`showPicker`in HTMLInputElement.prototype?r.showPicker():r.click()}))},Ou={__proto__:null,default:async(e,t={})=>{Array.isArray(t)&&(t=t[0]);let n=document.createElement(`a`),r=e;`body`in e&&(r=await async function(e,t){let n=e.getReader(),r=new ReadableStream({start:e=>async function t(){return n.read().then(({done:n,value:r})=>{if(!n)return e.enqueue(r),t();e.close()})}()}),i=await new Response(r).blob();return n.releaseLock(),new Blob([i],{type:t})}(e.body,e.headers.get(`content-type`))),n.download=t.fileName||`Untitled`,n.href=URL.createObjectURL(await r);let i=()=>{typeof a==`function`&&a()},a=t.legacySetup&&t.legacySetup(i,()=>a(),n);return n.addEventListener(`click`,()=>{setTimeout(()=>URL.revokeObjectURL(n.href),3e4),i()}),n.click(),null}};function ku(e){return new Promise((t,n)=>{e.toBlob(e=>{e?t(e):n(`Blob callback returned null!`)})})}var Au=/\.png$/i,ju=/\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;function Mu(e){return Au.test(e)}function Nu(e){return Mu(e)?e:`${e.replace(ju,``)}.png`}function Pu(e,t,{document:n,element:r}){n.handle=e,n.title=t,O(r)}var Fu=class{async execute(e){if(!e.canvas)return;X(e);let t=await yu(await ku(e.canvas),{fileName:Nu(e.document.title),extensions:[`.png`],description:`PNG files`});t&&Pu(t,t.name,e)}},Iu=class{async execute(e){X(e),e.canvas&&e.document.handle?await yu(await ku(e.canvas),void 0,e.document.handle):await new Fu().execute(e)}};function Lu(e){let{document:t,selection:n}=e;return!t.closing&&(t.dirty||!!n?.pixels)}async function Ru(e){if(!Lu(e))return;let t=await $e(`Save changes to ${e.document.title}?`,`warning`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)throw Error(`User cancelled operation.`);t===`yes`&&await new Iu().execute(e)}function zu(e){if(e.length<30||e[0]!==66||e[1]!==77)return!1;let t=new DataView(e.buffer,e.byteOffset,e.length);return(t.getUint32(14,!0)===12?t.getUint16(24,!0):t.getUint16(28,!0))===1}function Bu(e){return`createImageBitmap`in self?createImageBitmap(e):new Promise(t=>{let n=new Image;n.onload=()=>{URL.revokeObjectURL(n.src),t(n)},n.src=URL.createObjectURL(e)})}var Vu=[137,80,78,71,13,10,26,10],Hu=[73,72,68,82];function Uu(e){if(e.length<24||!Wu(e,0,Vu)||!Wu(e,12,Hu))return;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(16),r=t.getUint32(20);return n>0&&r>0?{width:n,height:r}:void 0}function Wu(e,t,n){return n.every((n,r)=>e[t+r]===n)}async function Gu(e,{canvas:t,previewCanvas:n,context:r},i){let a=new Uint8Array(await e.slice(0,30).arrayBuffer()),o=Uu(a.subarray(0,24));o&&!nt(o.width,o.height)&&await Ku();let s=await Bu(e);return nt(s.width,s.height)||(`close`in s&&s.close(),await Ku()),t&&n&&r&&(i?.(),t.width=n.width=s.width,t.height=n.height=s.height,r.fillStyle=`white`,r.fillRect(0,0,s.width,s.height),r.drawImage(s,0,0)),zu(a)}async function Ku(){throw await rt(),Error(`The image exceeds the supported bitmap size.`)}async function qu(e,t,n){X(n);try{await Ru(n)}catch{return}let r=t?await t.getFile():e,i=await Gu(r,n,()=>mu(n));n.history?.clear(),n.history?.commit(),n.document.dirty=!1;let a=qn(n);is(a),i?pu(a):a.blackAndWhite&&fu(a),Pu(Mu(r.name)?t:void 0,r.name,n)}function Ju(e){`launchQueue`in window&&window.launchQueue.setConsumer(async t=>{let[n]=t.files;n&&await qu(await n.getFile(),n,e)})}function Yu({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}var Xu=class{constructor(e){this.drawingContext=e,this.stack=[],this.stackPointer=-1}clear(){this.stack.length=0,this.stackPointer=-1}commit(){this.push(this.readEntry()),this.updateElement()}commitIfChanged(){let e=this.readEntry();e&&this.isCurrentEntry(e)||this.push(e),this.updateElement()}undo(){if(!this.canUndo())throw Error(`No actions to undo.`);this.stackPointer--,this.restoreEntry()}redo(){if(!this.canRedo())throw Error(`No actions to redo.`);this.stackPointer++,this.restoreEntry()}revert(){this.stackPointer>=0&&this.restoreEntry()}readEntry(){let{canvas:e,context:t}=this.drawingContext,n=e?.width??0,r=e?.height??0,i=t?.getImageData(0,0,n,r);return r&&n&&i?{height:r,width:n,imageData:i}:void 0}push(e){if(this.drawingContext.document.dirty=!0,this.stack.splice(this.stackPointer+1),this.stack.length===4&&this.stack.shift(),e){let t=this.stack.push(e);this.stackPointer=t-1}}isCurrentEntry({height:e,width:t,imageData:n}){if(this.stackPointer<0)return!1;let r=this.stack[this.stackPointer];if(r.height!==e||r.width!==t)return!1;let i=Yu(n),a=Yu(r.imageData);for(let e=0;e<i.length;e++)if(i[e]!==a[e])return!1;return!0}restoreEntry(){let{height:e,width:t,imageData:n}=this.stack[this.stackPointer],{canvas:r,previewCanvas:i,context:a}=this.drawingContext;r&&i&&a&&(r.height=i.height=e,r.width=i.width=t,a.putImageData(n,0,0)),this.updateElement()}updateElement(){O(this.drawingContext.element)}canUndo(){return this.stackPointer>0}canRedo(){return this.stackPointer>=0&&this.stackPointer<this.stack.length-1}};function Zu(e){return e=e.replace(/(Ctrl\+(\S+))/g,`$1,⌘+$2`),e=e.replace(/Shft/g,`shift`),e=e.replace(/PgUp/g,`pageup`),e=e.replace(/PgDn/g,`pagedown`),e}function Qu(e){e.addEventListener(`dragover`,e=>{e.preventDefault()}),e.addEventListener(`drop`,async t=>{t.preventDefault();let{drawingContext:n}=e,r=[...t.dataTransfer?.items??[]].filter(({kind:e})=>e===`file`);for(let e of r){let t=await e.getAsFileSystemHandle();if(t&&$u(t)){await qu(await t.getFile(),t,n);return}}})}function $u(e){return e.kind===`file`}var ed=8192;function td(e){return au(e)}function nd(e,t){let n=e=>t>0?e*2:Math.ceil(e/2),r=n(e.width),i=n(e.height);return{x:e.x+Math.trunc((e.width-r)/2),y:e.y+Math.trunc((e.height-i)/2),width:r,height:i}}function rd(e,t){let{selection:n,tool:r}=e;if(!n)return!1;let i=nd(n,t);return Math.max(i.width,i.height)>ed?!0:Qo(e)&&!r.instance?.onScaleWhileHeld?.()?!1:(Oa(e,!0),(i.width!==n.width||i.height!==n.height)&&ka(e,i),!0)}var id=class{canExecute(e){let t=L(e);return t?t.hasSelection():!!e.selection}execute(e){let t=L(e);t?t.clearSelection():e.selection&&e.context&&(Fa(e),e.history?.commit())}};async function ad(e,{x:t,y:n,width:r,height:i,pixels:a,mask:o},s){let c=a??e.getImageData(t,n,r,i),l=document.createElement(`canvas`);l.width=r,l.height=i;let u=l.getContext(`2d`),d=u?.createImageData(r,i);if(u&&d){if(d.data.set(c.data),o&&!a){let{r:e,g:t,b:n}=ir(s);o.forEach((r,i)=>{r||d.data.set([e,t,n,255],4*i)})}u.putImageData(d,0,0)}return ku(l)}var od=class{canExecute(e){let t=L(e);return t?t.hasSelection():`write`in navigator.clipboard&&!!e.selection}async execute(e){let t=L(e);if(t){await t.copy();return}let{colors:n,context:r,selection:i}=e;r&&i&&await navigator.clipboard.write([new ClipboardItem({"image/png":ad(r,i,n.secondary)})])}},sd=class{canExecute({selection:e}){return!!e}async execute({colors:e,context:t,selection:n}){t&&n&&await yu(await ad(t,n,e.secondary))}},cd=class{constructor(){this.copy=new od,this.clearSelection=new id}canExecute(e){return this.copy.canExecute(e)&&this.clearSelection.canExecute(e)}async execute(e){let t=L(e);t?await t.cut():(await this.copy.execute(e),this.clearSelection.execute(e))}};function ld(e){ws(e.tool)&&(e.previousEditingTool=e.tool),e.text.active=!1,fo(e),e.tool!==cs&&e.element?.forgetTool?.(),e.tool=cs}function ud(e,{canvas:t}){let n=t?.ownerDocument.createElement(`canvas`);if(!n)return;let{width:r,height:i}=e;n.width=r,n.height=i;let a=n.getContext(`2d`);if(a)return a.fillStyle=`white`,a.fillRect(0,0,r,i),a.drawImage(e,0,0),a.getImageData(0,0,r,i)}function dd({canvas:e,context:t,colors:n,history:r},i=!0){e&&t&&r&&(t.fillStyle=n.secondary,t.fillRect(0,0,e.width,e.height),i&&r.commit())}function fd(e,t,n){let{canvas:r,previewCanvas:i,context:a}=e;if(!r||!i||!a)return;let o=a.getImageData(0,0,r.width,r.height);r.width=i.width=t,r.height=i.height=n,dd(e,!1),a.putImageData(o,0,0)}async function pd(e,t){let{canvas:n,context:r,previewCanvas:i}=t;if(!n||!r||!i)return;if(X(t),!nt(e.width,e.height)){await rt();return}let a=ud(e,t);if(!a)return;let o;if(e.width>n.width||e.height>n.height){let t=await $e(`The image in the clipboard is larger than the bitmap.
Would you like the bitmap enlarged?`,`question`,`Paint`,`yes-no-cancel`);if(t!==`yes`&&t!==`no`)return;if(t===`yes`&&(o={width:Math.max(e.width,n.width),height:Math.max(e.height,n.height)},!nt(o.width,o.height))){await rt();return}}let s=qn(t);s.element?.endText?.(),o&&(fd(s,o.width,o.height),s.history?.commit()),s.blackAndWhite&&pr(a.data),ld(s),s.selection={...Jo(s),width:e.width,height:e.height,pixels:a},O(s.element)}var md=class{canExecute(){return!!navigator.clipboard?.read}async execute(e){let t=L(e);if(t){await t.paste();return}let n=await navigator.clipboard.read();for(let t of n)for(let n of t.types.filter(e=>/^image\//.test(e)))try{await pd(await Bu(await t.getType(n)),e);return}catch(e){console.error(`Clipboard API paste error`,e)}}},hd=class{async execute(e){let t;try{t=await _u()}catch(t){throw L(e)?.blockKeys(),t}await pd(await Bu(t),e)}},gd=class{canExecute(e){return e&&L(e)?!1:e?.history?.canRedo()??!1}execute(e){e&&(X(e),e.history?.canRedo()&&e.history.redo())}},_d=class{execute(e){let t=L(e);if(t){t.selectAll();return}if(!e.canvas)return;X(e),ld(e);let{width:n,height:r}=e.canvas;e.selection={x:0,y:0,width:n,height:r},O(e.element)}},vd={caption:`Undo`,mnemonic:`U`,shortcut:`Ctrl+Z`,helpText:`Undoes the last action.`,instance:new class{canExecute(e){return e&&L(e)?!0:(e?.tool.instance?.isDrawing?.(e)??!1)||(e?.history?.canUndo()??!1)}execute(e){let t=e&&L(e);t?t.undo():e?.tool.instance?.onCancel?.(e)||e?.history?.undo()}}},yd={caption:`Cut`,mnemonic:`t`,shortcut:`Ctrl+X`,helpText:`Cuts the selection and puts it on the Clipboard.`,instance:new cd},bd={caption:`Copy`,mnemonic:`C`,shortcut:`Ctrl+C`,helpText:`Copies the selection and puts it on the Clipboard.`,instance:new od},xd={caption:`Paste`,mnemonic:`P`,shortcut:`Ctrl+V`,helpText:`Inserts the contents of the Clipboard.`,instance:new md},Sd={caption:`Clear Selection`,mnemonic:`l`,shortcut:`Del`,helpText:`Deletes the selection.`,instance:new id},Cd={caption:`Select All`,mnemonic:`A`,shortcut:`Ctrl+L`,helpText:`Selects everything.`,instance:new _d},wd={caption:`Copy To…`,mnemonic:`o`,helpText:`Copies the selection to a file.`,instance:new sd},Td={caption:`Paste From…`,mnemonic:`F`,helpText:`Pastes a file into the selection.`,instance:new hd},Ed={caption:`Edit`,mnemonic:`E`,helpText:``,entries:[vd,{caption:`Repeat`,mnemonic:`R`,shortcut:`F4`,helpText:`Redoes the previously undone action.`,instance:new gd},{separator:!0},yd,bd,xd,Sd,Cd,{separator:!0},wd,Td]},Dd=class{async execute(e){try{e.selection?.pixels&&X(e),e.element?.endText?.(),await Ru(e),e.document.closing=!0,window.close(),e.document.closing=window.closed}catch{}}},Od=class{canExecute({selection:e,text:t}){return!e&&!t?.active}execute(e){X(e),dd(e)}},kd=class{async execute(e){try{X(e),await Ru(e),mu(e);let t=qn(e),n=t.blackAndWhite?t.colors.secondary:er.secondary;t.blackAndWhite=!1,t.palette=[...tr],t.colors={...er,secondary:n},is(t);let{width:r,height:i}=ot();fd(t,r,i),t.history?.clear(),new Od().execute(t),t.colors={...er},t.document.dirty=!1,Pu(void 0,`untitled`,t)}catch{}}},Ad=class{async execute(e){X(e);let t=await _u({extensions:[`.png`],description:`PNG Files`});await qu(t,t.handle,e)}},jd=class{execute(e){X(e),window.print()}},Md=class{constructor(){this.fakePng=this.getFileFromPngBlob(new Blob,`fake.png`)}canExecute(){return!!navigator.canShare&&navigator.canShare({files:[this.fakePng]})}async execute(e){let{canvas:t,document:n}=e;if(t){let e=await ku(t);await navigator.share({files:[this.getFileFromPngBlob(e,`${n.title}.png`)],title:n.title})}}getFileFromPngBlob(e,t){return new File([e],t,{type:`image/png`})}},Nd={caption:`File`,mnemonic:`F`,helpText:``,entries:[{caption:`New`,mnemonic:`N`,shortcut:`Ctrl+N`,helpText:`Creates a new document.`,instance:new kd},{caption:`Open…`,mnemonic:`O`,shortcut:`Ctrl+O`,helpText:`Opens an existing document.`,instance:new Ad},{caption:`Save`,mnemonic:`S`,shortcut:`Ctrl+S`,helpText:`Saves the active document.`,instance:new Iu},{caption:`Save As…`,mnemonic:`A`,helpText:`Saves the active document with a new name.`,instance:new Fu},{separator:!0},{caption:`Print Preview`,mnemonic:`v`,helpText:`Displays full pages.`,instance:new jd},{caption:`Page Setup…`,mnemonic:`t`,helpText:`Changes the page layout.`,instance:new jd},{caption:`Print…`,mnemonic:`P`,shortcut:`Ctrl+P`,helpText:`Prints the active document and sets printing options.`,instance:new jd},{separator:!0},{caption:`Send…`,mnemonic:`e`,helpText:`Sends a picture by using mail or fax.`,instance:new Md},{separator:!0},{caption:`Set As Wallpaper (Tiled)`,mnemonic:`W`,helpText:`Tiles this bitmap as the desktop wallpaper.`,instance:null},{caption:`Set As Wallpaper (Centered)`,mnemonic:`l`,helpText:`Centers this bitmap as the desktop wallpaper.`,instance:null},{separator:!0},{caption:`Recent File`,instance:null,helpText:`Opens this document.`},{separator:!0},{caption:`Exit`,mnemonic:`x`,shortcut:`Alt+F4`,helpText:`Quits Paint.`,instance:new Dd}]},Pd={caption:`Help`,mnemonic:`H`,helpText:``,entries:[{caption:`Help Topics`,mnemonic:`H`,helpText:`Displays Help for the current task or command.`},{separator:!0},{caption:`About Paint`,mnemonic:`A`,helpText:`Displays program information, version number, and copyright.`,instance:new class{execute(){Qe(`paint-dialog-about`)}}}]},Fd=class{async execute(e){X(e);let{previewCanvas:t,context:n}=e;if(!t||!n)return;let{canvas:r}=n;this.unit??=St();let i=await Qe(`paint-dialog-attributes`,{fields:pt({width:r.width,height:r.height},this.unit),color:e.blackAndWhite?`black-and-white`:`colors`,keepUnit:e=>this.keepUnit(e)});if(!i)return;this.keepUnit(i.unit);let{width:a,height:o}=i;if(!this.isValidValue(a)||!this.isValidValue(o)){await $e(`Bitmaps must be greater than one pixel on a side.`,`warning`,`Paint`);return}if(!nt(a,o)){await rt();return}let s=i.color===`black-and-white`&&!e.blackAndWhite?await Ld():void 0;(a!==r.width||o!==r.height)&&(fd(e,a,o),e.history?.commit(),st({width:a,height:o}));let c=qn(e);s===`yes`?uu(c):i.color===`colors`&&c.blackAndWhite&&du(c),O(c.element)}keepUnit(e){this.unit=e,Ct(e)}isValidValue(e){return isFinite(e)&&e>0}},Id=497;function Ld(){return Qe(`paint-dialog-message-box`,{prompt:`Converting to black and white cannot be undone.  This action affects the current file and may cause some loss of color information.
Do you want to continue?`,icon:`warning`,title:`Paint`,layout:`yes-no`,closeDisabled:!0,width:Id})}var Rd=class{execute(e){let{selection:t}=e;if(t||X(e),t?.pixels){let{data:n}=t.pixels;for(let e=0;e<n.length;e++)e%4!=3&&(n[e]=255-n[e]);O(e.element);return}let{canvas:n,context:r,history:i}=e;if(r&&n){let e=r.globalCompositeOperation;r.globalCompositeOperation=`difference`,r.fillStyle=`white`,t?r.fillRect(t.x,t.y,t.width,t.height):r.fillRect(0,0,n.width,n.height),r.globalCompositeOperation=e,i?.commit()}}},zd=class e{async execute(t){X(t);let{context:n,canvas:r,previewCanvas:i,history:a}=t,o=await Qe(`paint-dialog-flip-and-rotate`);o&&r&&n&&i&&a&&e.flipOrRotate(o,r,i,n,a)}static flipOrRotate(t,n,r,i,a){let o=e.cloneCanvas(n);t.action===`flip`?e.flip(t.param,n,i):t.action===`rotate`&&e.rotate(t.param,n,r,i),i.drawImage(o,0,0),i.setTransform(1,0,0,1,0,0),a.commit()}static cloneCanvas(e){let t=document.createElement(`canvas`);return t.width=e.width,t.height=e.height,t.getContext(`2d`)?.drawImage(e,0,0),t}static flip(e,t,n){e===`horizontal`?(n.translate(t.width,0),n.scale(-1,1)):e===`vertical`&&(n.translate(0,t.height),n.scale(1,-1))}static rotate(t,n,r,i){t===90?(e.rotateCanvas(n,r),i.translate(n.width,0),i.rotate(e.getRadianAngle(90))):t===180?(i.translate(n.width,n.height),i.rotate(e.getRadianAngle(180))):t===270&&(e.rotateCanvas(n,r),i.translate(0,n.height),i.rotate(e.getRadianAngle(270)))}static rotateCanvas(e,t){let{height:n,width:r}=e;e.height=t.height=r,e.width=t.width=n}static getRadianAngle(e){return e*Math.PI/180}};function Bd(e,t){return e+Math.trunc(e*(t-100)/100)}function Vd(e,t){return Math.round(e*Xd(t))}function Hd(e,t,n){let r=n?e-1:e+1;return Array.from({length:e},(e,n)=>Math.round((r-n)*Xd(t)))}function Ud(e,t,n,r,i){let{width:a,height:o}=Gd(t,n,r),s=e.createImageData(a,o),c=Yd(s);return Jd(c,a,i),Kd(Yd(t),t.width,c,a,n,r),s}function Wd(e,t,n,r){let{width:i,height:a}=Gd(t,n,r),o=new Uint8Array(i*a);for(let n=0;n<t.height;n++){let r=n*t.width;o.set(e.subarray(r,r+t.width),n*i)}return o}function Gd({width:e,height:t},n,r){let i=Vd(n?t:e,r);return n?{width:e+i,height:t}:{width:e,height:t+i}}function Kd(e,t,n,r,i,a){let o=e.length/t,s=n.length/r,c=Hd(i?o:t,a,i);for(let a=0;a<o;a++)for(let o=0;o<t;o++){let l=i?o+c[a]:o,u=i?a:a+c[o];u<s&&(n[u*r+l]=e[a*t+o])}}function qd(e,t,n){return{x:e.x+Math.trunc((e.width-t)/2),y:e.y+Math.trunc((e.height-n)/2),width:t,height:n}}function Jd(e,t,n){let r=({r:e,g:t,b:n})=>new Uint32Array(new Uint8Array([e,t,n,255]).buffer)[0];if(typeof n!=`function`)e.fill(r(n));else for(let i=0;i<e.length;i++)e[i]=r(n(i%t,Math.floor(i/t)))}function Yd({data:e}){return new Uint32Array(e.buffer,e.byteOffset,e.byteLength/4)}function Xd(e){return Math.tan(e*Math.PI/180)}var Zd=class e{async execute(t){t.selection||(t.element?.endText?.(),X(t));let n=await Qe(`paint-dialog-stretch-skew`);if(!n)return;let r=qn(t);r.selection?await e.changeSelection(r,n):await e.changePicture(r,n),O(r.element)}static async changeSelection(t,n){let{colors:r,context:i,selection:a}=t;if(!a||!i)return;let o=n.stretchHorizontal?Bd(a.width,n.percent):a.width,s=n.stretchHorizontal?a.height:Bd(a.height,n.percent);if(o!==a.width||s!==a.height){if(!await e.fits(o,s))return;ka(t,{...a,width:o,height:s})}let{skewHorizontal:c,degrees:l}=n,u=Vd(c?a.height:a.width,l);if(!(l>0&&await e.fits(a.width+(c?u:0),a.height+(c?0:u)))||(Oa(t,!1),!a.pixels))return;a.mask&&=Wd(a.mask,a,c,l);let d=Gd(a.pixels,c,l),f=qd(a,d.width,d.height);a.pixels=Ud(i,a.pixels,c,l,vr(r.secondary,t)),a.leftOutWhite=void 0,Object.assign(a,f)}static async changePicture(t,n){let{canvas:r,colors:i,context:a}=t;if(!r||!a)return;let o=n.stretchHorizontal?Bd(r.width,n.percent):r.width,s=n.stretchHorizontal?r.height:Bd(r.height,n.percent);if(o!==r.width||s!==r.height){if(!await e.replacePicture(t,o,s,e=>Ta(a,e,o,s,t.blackAndWhite)))return;st({width:o,height:s})}if(n.degrees>0){let{skewHorizontal:o,degrees:s}=n,c=vr(i.secondary,t),l=Vd(o?r.height:r.width,s);await e.replacePicture(t,r.width+(o?l:0),r.height+(o?0:l),e=>Ud(a,e,o,s,c))}}static async fits(e,t){return nt(e,t)?!0:(await rt(),!1)}static async replacePicture(t,n,r,i){let{canvas:a,context:o,history:s}=t;if(!a||!o||!await e.fits(n,r))return!1;let c=i(o.getImageData(0,0,a.width,a.height));return fd(t,c.width,c.height),o.putImageData(c,0,0),s?.commit(),!0}},Qd={caption:`Flip/Rotate…`,mnemonic:`F`,helpText:`Flips or rotates the picture or a selection.`,instance:new zd},$d={caption:`Stretch/Skew…`,mnemonic:`S`,shortcut:`Ctrl+W`,helpText:`Stretches or skews the picture or a selection.`,instance:new Zd},ef={caption:`Invert Colors`,mnemonic:`I`,shortcut:`Ctrl+I`,helpText:`Inverts the colors of the picture or a selection.`,instance:new Rd},tf={caption:`Image`,mnemonic:`I`,helpText:``,entries:[Qd,$d,ef,{caption:`Attributes…`,mnemonic:`A`,shortcut:`Ctrl+E`,helpText:`Changes the attributes of the picture.`,instance:new Fd},{caption:`Clear Image`,mnemonic:`C`,shortcut:`Ctrl+Shft+N`,helpText:`Clears the picture or selection.`,instance:new Od}]},nf=class{async execute({palette:e}){let t=e.length,n=4+t*4,r=24+t*4,i=new ArrayBuffer(r),a=new Uint8Array(i),o=new DataView(i),s=new TextEncoder;a.set(s.encode(`RIFF`)),o.setUint32(4,r-8,!0),a.set(s.encode(`PAL `),8),a.set(s.encode(`data`),12),o.setUint32(16,n,!0),o.setUint16(20,768,!0),o.setUint16(22,t,!0);let c=document.createElement(`canvas`).getContext(`2d`);for(let n=0;n<t;n++){c.fillStyle=e[n],c.fillRect(0,0,1,1);let[t,r,i]=c.getImageData(0,0,1,1).data,a=24+n*4;o.setUint8(a,t),o.setUint8(a+1,r),o.setUint8(a+2,i),o.setUint8(a+3,0)}await yu(new Blob([i],{type:`application/octet-stream`}),{fileName:`untitled.pal`,extensions:[`.pal`],description:`Palette`})}},rf=class{async execute(e){try{let t=await _u({extensions:[`.pal`],description:`Palette`});await this.updateContextFromFile(t,e)}catch{}}async updateContextFromFile(e,t){try{let n=await e.arrayBuffer();this.readPalette(n).forEach((e,n)=>t.palette[n]=e),O(t.element)}catch{await $e(`${e.name}\nPaint cannot open this file.\nThis file is not in the correct format.`,`warning`,`Paint`)}}readPalette(e){let t=new DataView(e),n=new TextDecoder;if(n.decode(e.slice(0,4))!==`RIFF`)throw Error(`Non-RIFF palettes are not supported.`);if(n.decode(e.slice(8,12))!==`PAL `)throw Error(`Only PAL form types are supported.`);if(n.decode(e.slice(12,16))!==`data`)throw Error(`Expected a data chunk.`);let r=[],i=t.getUint16(22,!0);for(let e=0;e<i;e++){let n=24+e*4,i=t.getUint8(n),a=t.getUint8(n+1),o=t.getUint8(n+2);r.push(`rgb(${i} ${a} ${o})`)}return r.slice(0,26)}},af=class{isChecked({drawOpaque:e}){return e}execute(e){e.drawOpaque=!e.drawOpaque,O(e.element)}},of={caption:`Options`,mnemonic:`O`,helpText:``,entries:[{caption:`Edit Colors…`,mnemonic:`E`,helpText:`Creates a new color.`,instance:new class{execute(e){e.element?.dispatchEvent(new CustomEvent(`edit-color`))}}},{caption:`Get Colors…`,mnemonic:`G`,helpText:`Uses a previously saved palette of colors.`,instance:new rf},{caption:`Save Colors…`,mnemonic:`S`,helpText:`Saves the current palette of colors to a file.`,instance:new nf},{caption:`Draw Opaque`,mnemonic:`D`,helpText:`Makes the current selection either opaque or transparent.`,instance:new af}]},sf=class{async execute(e){let t=await Qe(`paint-dialog-custom-zoom`,{currentMagnifierSize:e.magnifierSize});t?.magnifierSize?(ns(e,t.magnifierSize),O(e.element)):L(e)?.releaseKeys()}},cf=class{canExecute(e){return e.magnifierSize!==4}execute(e){ns(e,4),O(e.element)}},lf=class{canExecute(e){return e.magnifierSize!==1}execute(e){ns(e,1),O(e.element)}},uf=class{isChecked(e){return e.text.showToolbar??!1}canExecute(e){return e.text.active}execute(e){if(e.text.showToolbar=!e.text.showToolbar,fo(e),O(e.element),e.view.textToolbar){let t=e.element?.getRootNode();requestAnimationFrame(()=>t?.querySelector(`paint-dialog-text-toolbar`)?.focus())}}},df=class{async execute(e){let{canvas:t,selection:n}=e;if(!t)return;if(L(e)?.blockKeys(),!n?.pixels){await t.requestFullscreen();return}let{view:r,discard:i}=this.createView(e,t);try{await r.requestFullscreen()}catch(e){throw i(),e}}createView(e,t){let{ownerDocument:n}=t,r=n.createElement(`canvas`);r.width=t.width,r.height=t.height,r.style.imageRendering=`pixelated`;let i=r.getContext(`2d`);i?.drawImage(t,0,0),ja({...e,context:i});let a=!1,o=()=>{n.exitFullscreen().catch(()=>{})},s=e=>{e.repeat||(a=!0,o())},c=()=>{n.removeEventListener(`keydown`,s,!0),n.removeEventListener(`pointerdown`,s,!0),r.remove()};return n.addEventListener(`keydown`,s,!0),n.addEventListener(`pointerdown`,s,!0),r.addEventListener(`fullscreenchange`,()=>{n.fullscreenElement===r?a&&o():c()}),n.body.append(r),{view:r,discard:c}}},ff=class{isChecked({view:{statusBar:e}}){return e}execute(e){e.view.statusBar=!e.view.statusBar,O(e.element)}},pf=class{isChecked({view:{toolBox:e}}){return e}execute(e){Wn(e,`toolBox`,!e.view.toolBox),O(e.element)}},mf=class{isChecked({view:{colorBox:e}}){return e}execute(e){Wn(e,`colorBox`,!e.view.colorBox),O(e.element)}},hf=class{canExecute(e){return e.magnifierSize>=4}isChecked(e){return this.canExecute(e)&&e.showGrid==1}execute(e){e.showGrid=!e.showGrid,O(e.element)}},gf={caption:`Text Toolbar`,mnemonic:`e`,helpText:`Shows or hides the text toolbar.`,instance:new uf},_f=[Nd,Ed,{caption:`View`,mnemonic:`V`,helpText:``,entries:[{caption:`Tool Box`,shortcut:`Ctrl+T`,mnemonic:`T`,helpText:`Shows or hides the tool box.`,instance:new pf},{caption:`Color Box`,shortcut:`Ctrl+A`,mnemonic:`C`,helpText:`Shows or hides the color box.`,instance:new mf},{caption:`Status Bar`,mnemonic:`S`,helpText:`Shows or hides the status bar.`,instance:new ff},{separator:!0},{caption:`Zoom`,mnemonic:`Z`,helpText:``,entries:[{caption:`Normal Size`,mnemonic:`N`,shortcut:`Ctrl+PgUp`,helpText:`Zooms the picture to 100%.`,instance:new lf},{caption:`Large Size`,mnemonic:`L`,shortcut:`Ctrl+PgDn`,helpText:`Zooms the picture to 400%.`,instance:new cf},{caption:`Custom…`,mnemonic:`u`,helpText:`Zooms the picture.`,instance:new sf},{separator:!0},{caption:`Show Grid`,mnemonic:`G`,shortcut:`Ctrl+G`,helpText:`Shows or hides the grid.`,instance:new hf},{caption:`Show Thumbnail`,mnemonic:`h`,helpText:`Shows or hides the thumbnail view of the picture.`,instance:new jc}]},{caption:`View Bitmap`,mnemonic:`V`,shortcut:`Ctrl+F`,helpText:`Displays the entire picture.`,instance:new df},gf]},tf,of,Pd],vf=[yd,bd,xd,Sd,Cd,{separator:!0},wd,Td,{separator:!0},{...Qd,mnemonic:`R`},$d,ef],yf=`For Help, click Help Topics on the Help Menu.`,bf=class extends v{static get styles(){return o`
      :host {
        --button-face: rgb(192 192 192);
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
    `}constructor(){super(),this.areaText=``,this.coordinateText=``,this.helpText=yf,this.drawingContext=I,this.resizeListener=()=>this.requestUpdate(),this.previousTitle=``,this.areaText=``,this.coordinateText=``,this.helpText=yf,this.drawingContext=I,this.drawingContext.history=new Xu(this.drawingContext),this.addEventListener(`set-help-text`,(e=>{this.helpText=e.detail??yf})),this.addEventListener(`coordinate`,(e=>{this.coordinateText=e.detail?`${e.detail.x},${e.detail.y}`:``})),this.addEventListener(`area`,(e=>{this.areaText=e.detail?`${e.detail.width}x${e.detail.height}`:``})),this.addEventListener(`drawing-context-changed`,(e=>{let t=e.detail;lu(t),this.drawingContext=t})),this.addEventListener(`invoke-action`,(e=>{e.detail(this.drawingContext)})),this.addEventListener(`open-context-menu`,(e=>{let t=this.shadowRoot?.querySelector(`paint-menu-bar`);t&&(t.activeMenu=null),this.selectionMenuPosition=e.detail})),this.addEventListener(`close-context-menu`,()=>{this.selectionMenuPosition=void 0}),this.addEventListener(`canvas-ready`,()=>Ju(this.drawingContext)),this.beforeUnloadListener=this.onBeforeUnload.bind(this),window.addEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener=this.onKeyDown.bind(this),window.addEventListener(`keydown`,this.keyDownListener),window.addEventListener(`resize`,this.resizeListener),Qu(this),this.registerHotkeys(_f)}registerHotkeys(e){e.filter(e=>!(`separator`in e&&e.separator)).forEach(e=>{`entries`in e&&Array.isArray(e.entries)&&this.registerHotkeys(e.entries),`shortcut`in e&&typeof e.shortcut==`string`&&Y(Zu(e.shortcut),()=>(!w()&&!Qo(this.drawingContext)&&!L(this.drawingContext)?.keepsShortcuts()&&this.canActionExecute(e,this.drawingContext)&&this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance?.execute.bind(e.instance),bubbles:!0,composed:!0})),!1))})}canActionExecute(e,t){return e.instance?!e.instance.canExecute||e.instance.canExecute(t):!1}render(){return this.dispatchTitleChangeEvent(),g`
      <paint-menu-bar
        .entries="${_f}"
        .drawingContext="${this.drawingContext}"
      ></paint-menu-bar>
      ${this.renderDockedColorBox(`top`)}
      <div>
        ${this.renderDockedToolBox(`left`)}
        <paint-canvas .drawingContext="${this.drawingContext}"></paint-canvas>
        ${this.renderDockedToolBox(`right`)}
      </div>
      ${this.renderDockedColorBox(`bottom`)}
      ${this.drawingContext.view.statusBar?g` <paint-status-bar
            helpText="${this.helpText}"
            coordinateText="${this.coordinateText}"
            areaText="${this.areaText}"
          ></paint-status-bar>`:``}
      ${this.drawingContext.view.textToolbar?g` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`:``}
      ${this.renderFloatingBar(`toolBox`)}
      ${this.renderFloatingBar(`colorBox`)}
      ${gn(this.drawingContext)?g` <paint-dialog-thumbnail
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-thumbnail>`:``}
      <paint-context-menu
        label="Selection"
        .entries="${vf}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `}isDockedAt(e,t){let{view:n}=this.drawingContext,r=n[xn(e)];return n[e]&&r.docked&&r.side===t}renderDockedToolBox(e){return this.isDockedAt(`toolBox`,e)?g` <paint-tool-bar
          class="${e}"
          @pointerdown="${e=>Vs(this,`toolBox`,e)}"
        >
          <paint-ruler></paint-ruler>
          <paint-tool-box
            .drawingContext="${this.drawingContext}"
            style="${E({"margin-top":`${Rs(this,`toolBox`)-2}px`})}"
          ></paint-tool-box>
          <paint-ruler></paint-ruler>
        </paint-tool-bar>`:``}renderDockedColorBox(e){return this.isDockedAt(`colorBox`,e)?this.renderColorRow(e):``}renderColorRow(e){let t=g`<paint-color-box
      .drawingContext="${this.drawingContext}"
      style="${E({"margin-left":`${Rs(this,`colorBox`)}px`})}"
    ></paint-color-box>`,n=g`<paint-ruler></paint-ruler>`;return g` <paint-tool-bar
      class="color-box ${e}"
      @pointerdown="${e=>Vs(this,`colorBox`,e)}"
    >
      ${e===`top`?[n,t]:[t,n]}
    </paint-tool-bar>`}renderFloatingBar(e){let{view:t}=this.drawingContext;return t[e]&&!t[xn(e)].docked?g`<paint-dialog-floating-bar
          .bar="${e}"
          .drawingContext="${this.drawingContext}"
        ></paint-dialog-floating-bar>`:``}dispatchTitleChangeEvent(){this.previousTitle!==this.drawingContext.document.title&&(this.previousTitle=this.drawingContext.document.title,this.dispatchEvent(new CustomEvent(`titlechange`,{detail:{title:this.drawingContext.document.title},composed:!0,bubbles:!0})))}onBeforeUnload(e){Lu(this.drawingContext)&&(e.preventDefault(),e.returnValue=``)}onKeyDown(e){if(w())return;let t=td(e);if(t!==0&&rd(this.drawingContext,t)){e.preventDefault(),O(this);return}let n=au(e);n!==0&&ou(this.drawingContext,n)&&(e.preventDefault(),this.drawingContext.shiftKey=e.shiftKey,O(this))}disconnectedCallback(){super.disconnectedCallback(),this.beforeUnloadListener&&window.removeEventListener(`beforeunload`,this.beforeUnloadListener),this.keyDownListener&&window.removeEventListener(`keydown`,this.keyDownListener),window.removeEventListener(`resize`,this.resizeListener)}};C([x()],bf.prototype,`areaText`,void 0),C([x()],bf.prototype,`coordinateText`,void 0),C([x()],bf.prototype,`helpText`,void 0),C([x()],bf.prototype,`drawingContext`,void 0),C([x()],bf.prototype,`selectionMenuPosition`,void 0),bf=C([y(`paint-app`)],bf);var xf=class extends v{constructor(...e){super(...e),this.thin=!1}static get styles(){return o`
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
    `}updated(e){super.updated(e);let{box:t,style:n}=this;n.setProperty(`display`,t?``:`none`),n.setProperty(`left`,`${t?.x??0}px`),n.setProperty(`top`,`${t?.y??0}px`),n.setProperty(`width`,`${t?.width??0}px`),n.setProperty(`height`,`${t?.height??0}px`)}render(){return g`<div class="top"></div>
      <div class="right"></div>
      <div class="bottom"></div>
      <div class="left"></div>`}};C([b({type:Object})],xf.prototype,`box`,void 0),C([b({type:Boolean,reflect:!0})],xf.prototype,`thin`,void 0),xf=C([y(`paint-bar-outline`)],xf);var Sf=class extends v{static get styles(){return o`
      :host,
      * {
        box-sizing: border-box;
      }

      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);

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

      :host(:focus) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
      }

      :host(:focus) div.inline-border {
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      :host(:active:hover) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
      }

      :host(:active:hover) div.inline-border {
        border-color: var(--button-dark);

        padding-right: 2px;
        padding-bottom: 2px;
      }

      :host(:active:hover) div.focus-border {
        padding-top: 1px;
        padding-left: 1px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `}constructor(){super(),this.spaceHeld=!1,this.addEventListener(`keydown`,e=>{[`Enter`,`NumpadEnter`].includes(e.code)?(e.preventDefault(),this.dispatchEvent(new MouseEvent(`click`))):e.code===`Space`&&(e.preventDefault(),this.spaceHeld=!0)}),this.addEventListener(`keyup`,e=>{e.code===`Space`&&this.spaceHeld&&(e.preventDefault(),this.spaceHeld=!1,this.dispatchEvent(new MouseEvent(`click`)))}),this.addEventListener(`blur`,()=>{this.spaceHeld=!1})}render(){return g` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`}};Sf=C([y(`paint-button`)],Sf);var Cf={right:`ew-resize`,bottom:`ns-resize`,corner:`nwse-resize`};function wf(e){return e===`right`||e===`bottom`||e===`corner`?e:void 0}function Tf(e){return Math.floor((e-1)/2)}function Ef(e,t){return Math.floor(t.x)!==Math.floor(e.x)||Math.floor(t.y)!==Math.floor(e.y)}function Df(e,t,n,r){let i=Math.floor(n.x/r),a=Math.floor(n.y/r);return Of(e,{width:e===`bottom`?t.width:i,height:e===`right`?t.height:a})}function Of(e,t){let n=kf(t.width,1,et),r=kf(t.height,1,et);if(n*r<=67108864)return{width:n,height:r};if(e===`corner`){let e=Math.sqrt(tt/(n*r));n=Math.max(1,Math.floor(n*e))}return e===`bottom`||e===`corner`?r=Math.min(r,Math.floor(tt/n)):n=Math.floor(tt/r),{width:n,height:r}}function kf(e,t,n){return Math.max(t,Math.min(n,e))}var Af={across:2,along:2};function jf(e,t,n){return Math.round(e*t/n)}function Mf(e,t,n,r){let i={position:e/r,visible:Math.floor(t/r),content:Math.ceil(n/r)};return n>t&&e>=n-t-.5?{...i,position:Nf(i)}:i}function Nf({visible:e,content:t}){return Math.max(0,t-e)}function Pf(e,t){let n=Nf(t);return Number.isFinite(e)?Math.min(n,Math.max(0,Math.round(e))):e>0?n:0}function Ff(e){return Math.max(0,Math.min(16,Math.floor(e/2)))}function If(e,t){let n=Nf(t);if(n===0||e<8)return;let r=Math.max(8,jf(e,t.visible,t.content)),i=Pf(t.position,t);return{offset:jf(e-r,i,n),length:r}}function Lf(e,t,n,r){let i=t-n;return i<=0?0:jf(Math.min(i,Math.max(0,e)),Nf(r),i)}function Rf({visible:e}){return Math.max(1,Math.floor(e/4))}function zf(e){return 4*Rf(e)}function Bf(e,t,n){let[r,i]=t?[`ArrowUp`,`ArrowDown`]:[`ArrowLeft`,`ArrowRight`],a={[r]:-Rf(n),[i]:Rf(n),PageUp:-zf(n),PageDown:zf(n),Home:-1/0,End:1/0};return e in a?Pf(n.position+a[e],n):void 0}function Vf(e,t){return e<t.offset?-1:+(e>=t.offset+t.length)}function Hf(e,t,n,r){let i=n>e,a=r>t-(i?16:0);return i=n>e-(a?16:0),a=r>t-(i?16:0),{horizontal:i,vertical:a}}var Z=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.inCanvas=!1,this.startSize=ot(),this.canvasWidth=this.startSize.width,this.canvasHeight=this.startSize.height,this.pointerDown=!1,this.textBoxHeld=!1,this.textBoxEnded=!1,this.cancelled=!1,this.previewColor=`primary`,this.lastPointerEventTime=0,this.toolSize=``,this.awaitsLayout=!1,this.scrollBars={horizontal:!1,vertical:!1}}get isPointerHeld(){return this.pointerDown||this.cancelled||!!this.pictureDrag}get holdsTextBox(){return this.textBoxHeld}get endedTextBoxDrag(){return this.textBoxEnded}get scrollPosition(){let{magnifierSize:e}=this.drawingContext,t=this.shadowRoot?.querySelector(`.scroll-container`);return{x:Math.floor((t?.scrollLeft??0)/e),y:Math.floor((t?.scrollTop??0)/e)}}get viewSize(){let e=this.scrollContainer;return{width:e?.clientWidth??0,height:e?.clientHeight??0}}static get styles(){return o`
      :host {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        overflow: hidden;
      }

      /*
       * The scroll bars lie inside the inner edge of the frame, the vertical
       * one to the right of the picture and the horizontal one below it. A
       * bar that is not needed takes no room. Measured in Windows 95 Paint:
       * where both bars meet, a square of the button face fills the corner.
       */
      div.frame {
        height: 100%;

        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-bottom-color: var(--button-face);
        border-right-color: var(--button-face);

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
      div.outline {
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
    `}willUpdate(){let e=this.drawingContext.tool.instance,t=su(this.drawingContext),n=e===this.tool&&t!==this.toolSize;this.toolSize=t,n&&this.lastPointerPosition&&!this.cancelled&&!this.pictureDrag&&this.onPointerMove({...this.lastPointerPosition,shiftKey:this.drawingContext.shiftKey});let{magnifierSize:r,selection:i}=this.drawingContext,a=this.magnifierSize!==void 0&&r!==this.magnifierSize;a&&(this.keepScrollPosition(this.magnifierSize??1),this.awaitsLayout=!0,this.magnifierFrame=void 0),this.magnifierSize=r,a&&i&&this.finishTool(),e!==this.tool&&(this.pointerDown&&this.cancel(),this.toolCursor=void 0,this.magnifierFrame=void 0,this.finishTool(),j(this.drawingContext.previewContext),this.tool=e)}keepScrollPosition(e){let t=this.scrollContainer;!this.pendingScroll&&t&&(this.pendingScroll={x:Math.floor(t.scrollLeft/e),y:Math.floor(t.scrollTop/e)})}scrollToPendingPosition(e){let t=this.scrollContainer;if(this.pendingScroll&&t){let{magnifierSize:e}=this.drawingContext;t.scrollLeft=this.pendingScroll.x*e,t.scrollTop=this.pendingScroll.y*e,this.syncScrollBars()}e&&(this.pendingScroll=void 0)}forgetTool(){this.tool=void 0}finishTool(){this.tool?.onFinish?.(this.drawingContext)&&this.drawingContext.history?.commit()}getScreenSize(){let{canvas:e,magnifierSize:t}=this.drawingContext;return{width:`${(e?.width??this.canvasWidth)*t}px`,height:`${(e?.height??this.canvasHeight)*t}px`}}render(){let{magnifierSize:e}=this.drawingContext,t=E({transform:`scale(${e})`}),{width:n,height:r}=this.getScreenSize(),i=E({width:n,height:r,"--grid-size":`${e}px`}),a=E({"grid-template-columns":`3px ${n} 3px`,"grid-template-rows":`3px ${r} 3px`});return g`
      <div class="frame">
        <div
          class="scroll-container"
          id="picture-area"
          @scroll="${this.syncScrollBars}"
          @pointerdown="${this.onMarginPointerDown}"
          @contextmenu="${this.onMarginContextMenu}"
          @lostpointercapture="${this.onLostPointerCapture}"
        >
          <div class="document" style="${a}">
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="column-middle"
              style="${E(this.getMiddleHandleStyle(`column`))}"
            ></paint-handle>
            <paint-handle disabled></paint-handle>
            <paint-handle
              disabled
              class="row-middle"
              style="${E(this.getMiddleHandleStyle(`row`))}"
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
            ${this.drawingContext.showGrid&&this.drawingContext.magnifierSize>=4?g`<paint-grid style="${i}"></paint-grid>`:``}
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
    `}renderScrollBars(){let{horizontal:e,vertical:t}=this.scrollBars;return g`
      ${e?g`<paint-scroll-bar
            orientation="horizontal"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture horizontally"
            aria-controls="picture-area"
            @scroll-position="${this.onHorizontalScrollPosition}"
          ></paint-scroll-bar>`:``}
      ${t?g`<paint-scroll-bar
            orientation="vertical"
            ?frozen="${this.drawingContext.text.active}"
            aria-label="Scroll the picture vertically"
            aria-controls="picture-area"
            @scroll-position="${this.onVerticalScrollPosition}"
          ></paint-scroll-bar>`:``}
      ${e&&t?g`<div class="scroll-bar-corner"></div>`:``}
    `}onHorizontalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollLeft=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}onVerticalScrollPosition(e){this.scrollContainer&&(this.scrollContainer.scrollTop=e.detail*this.drawingContext.magnifierSize),this.syncScrollBars()}layoutScrollBars(){if(!this.frame||!this.documentArea)return;let{horizontal:e,vertical:t}=Hf(this.frame.clientWidth,this.frame.clientHeight,this.documentArea.offsetWidth,this.documentArea.offsetHeight);this.awaitsLayout=!1,e!==this.scrollBars.horizontal||t!==this.scrollBars.vertical?this.scrollBars={horizontal:e,vertical:t}:this.scrollToPendingPosition(!0),this.syncScrollBars()}syncScrollBars(){let e=this.scrollContainer;if(!e)return;let{magnifierSize:t}=this.drawingContext;Uf(this.horizontalScrollBar,Mf(e.scrollLeft,e.clientWidth,e.scrollWidth,t)),Uf(this.verticalScrollBar,Mf(e.scrollTop,e.clientHeight,e.scrollHeight,t))}renderSelectionFrame(){let{canvas:e,selection:t,magnifierSize:n,text:r}=this.drawingContext,i=t??F(r);if(!e||!i||t?.moving)return g``;let{left:a,top:o,right:s,bottom:c,patternOffset:l,handles:u}=Ua(i,n);return g`
      <div class="selection-frame">
        <div class="area" style="${E(this.getFrameAreaSize())}">
          <div class="line" style="${E({left:`${a+3}px`,top:`${o+3}px`,width:`${s-a+1}px`,height:`${c-o+1}px`,"background-position":`${-l.x}px ${-l.y}px`})}"></div>
          ${u.map(({x:e,y:t})=>g`<div
                class="handle"
                style="${E({left:`${e-1+3}px`,top:`${t-1+3}px`})}"
              ></div>`)}
          ${this.renderSelectionOutline(3)}
        </div>
      </div>
    `}renderSelectionOutline(e){let{outline:t}=this.drawingContext.selection??{};return t?this.renderOutline(t,e):g``}renderPictureOutline(){let e=this.pictureDrag?.size;return e?g`<div class="picture-outline">
      <div class="area" style="${E(this.getFrameAreaSize())}">
        ${this.renderOutline({x:0,y:0,...e},3)}
      </div>
    </div>`:g``}getFrameAreaSize(){let{canvas:e,magnifierSize:t}=this.drawingContext,n=(e?.width??this.canvasWidth)*t,r=(e?.height??this.canvasHeight)*t;return{width:`max(${n+6}px, 100cqw)`,height:`max(${r+6}px, 100cqh)`}}renderOutline(e,t){let{magnifierSize:n}=this.drawingContext,{x:r,y:i,width:a,height:o}=e;if(a*n===1||o*n===1)return g``;let s=r*n,c=i*n;return g`<div class="outline" style="${E({left:`${s+t}px`,top:`${c+t}px`,width:`${a*n}px`,height:`${o*n}px`,"background-position":`${-(Math.abs(s)%2)}px ${-(Math.abs(c)%2)}px`})}"></div>`}renderPictureHandle(e){let t=e===`corner`?void 0:{right:`row`,bottom:`column`}[e],n=E({"--handle-cursor":Cf[e],...t?this.getMiddleHandleStyle(t):{}});return g`<paint-handle
      data-handle="${e}"
      class="${t?`${t}-middle`:``}"
      style="${n}"
    ></paint-handle>`}getMiddleHandleStyle(e){let{canvas:t,magnifierSize:n}=this.drawingContext,r=(t?.width??this.canvasWidth)*n,i=(t?.height??this.canvasHeight)*n;return e===`row`?{"margin-top":`${Tf(i)}px`}:{"margin-left":`${Tf(r)}px`}}renderToolCursor(){if(!this.toolCursor)return g``;let{x:e,y:t,size:n,color:r}=this.toolCursor,{magnifierSize:i}=this.drawingContext,a=n*i,o=a<=2,s=E({transform:`translate(${e*i}px, ${t*i}px)`,width:`${a}px`,height:`${a}px`,"border-width":o?`0`:`1px`,"background-color":o?`black`:r});return g`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${E(this.getScreenSize())}">
          <div class="tool-cursor" style="${s}"></div>
        </div>
      </div>
    `}renderMagnifierFrame(){if(!this.magnifierFrame)return g``;let{x:e,y:t,width:n,height:r}=this.magnifierFrame,{magnifierSize:i}=this.drawingContext,a=E({left:`${e*i}px`,top:`${t*i}px`,width:`${n*i}px`,height:`${r*i}px`});return g`
      <div class="tool-cursor-anchor">
        <div class="tool-cursor-area" style="${E(this.getScreenSize())}">
          <div class="magnifier-frame" style="${a}"></div>
        </div>
      </div>
    `}updated(e){e.has(`drawingContext`)&&Ma(this.drawingContext),this.updateCursor(),e.has(`scrollBars`)&&this.syncScrollBars(),this.scrollToPendingPosition(e.has(`scrollBars`)||!this.awaitsLayout),this.awaitsLayout&&this.updateComplete.then(()=>this.layoutScrollBars())}firstUpdated(){if(!this.shadowRoot)throw Error(`Shadow root not present.`);this.addEventListener(`tool-cursor`,e=>{this.toolCursor=e.detail??void 0}),this.addEventListener(`magnifier-frame`,e=>{let t=e.detail;this.magnifierFrame=this.inCanvas&&t||void 0}),this.addEventListener(`scroll-picture`,e=>{this.pendingScroll=e.detail,this.requestUpdate()}),this.addEventListener(`selection-move`,()=>{this.drawingContext.selection?.outline?this.requestUpdate():Ma(this.drawingContext)}),this.addEventListener(`selection-menu`,e=>this.openSelectionMenu(e.detail));let e=this.shadowRoot.querySelector(`canvas.main`),t=this.shadowRoot.querySelector(`canvas.preview`),n=e.getContext(`2d`,{desynchronized:!0}),r=t.getContext(`2d`,{desynchronized:!0});if(!n||!r)throw Error(`Canvas context not present.`);n.imageSmoothingEnabled=!1;for(let e of[n,r])ua(e,()=>this.drawingContext.blackAndWhite);this.drawingContext.canvas=e,this.drawingContext.context=n,this.drawingContext.previewCanvas=t,this.drawingContext.previewContext=r,this.drawingContext.element=this,dd(this.drawingContext),this.drawingContext.document.dirty=!1,O(this),document.addEventListener(`pointermove`,e=>this.throttledPointerMove(e)),document.addEventListener(`pointerup`,e=>this.onPointerUp(e)),document.addEventListener(`pointercancel`,e=>this.onTextBoxPointerCancel(e)),Y(`*`,e=>{e.key===`Escape`&&this.onEscape(e)});let i=new ResizeObserver(()=>this.layoutScrollBars());this.frame&&this.documentArea&&(i.observe(this.frame),i.observe(this.documentArea)),this.dispatchEvent(new CustomEvent(`canvas-ready`,{bubbles:!0,composed:!0}))}throttledPointerMove(e){if(this.pictureDrag&&e.pointerId!==this.pictureDrag.pointerId)return;if(this.textBoxHeld&&!(e.buttons&1)){this.setLastPointerPosition(e),this.endTextBoxDrag(e.buttons!==0);return}if((this.pointerDown||this.pictureDrag)&&this.isOtherButtonPressed(e)&&(Ts(),!this.tool?.keepsDragOnOtherButton?.())){this.cancel();return}if(this.pictureDrag){this.movePictureHandle(e);return}if(this.cancelled){if(e.buttons!==0){this.setLastPointerPosition(e);return}this.endCancel()}let t=Date.now();t-this.lastPointerEventTime<8||(this.lastPointerEventTime=t,this.onPointerMove(e))}getToolEventArgs(e,t){let n=this.pointerDown?this.previewColor:`primary`,r=n===`primary`?`secondary`:`primary`,i={stroke:{key:n,value:this.drawingContext.colors[n]},fill:{key:r,value:this.drawingContext.colors[r]}};return[e,t,this.drawingContext,i]}onPointerDown(e){if(this.pictureDrag){e.preventDefault();return}e.button===2&&Ts();let t=this.isOnTextBoxFrame(e);if(t&&e.button!==0)e.preventDefault();else if(this.textBoxHeld=t,this.textBoxPointer=t?e.pointerId:void 0,this.drawingContext.text.active&&!t)this.endCancel(),this.setLastPointerPosition(e),this.endText(),e.preventDefault();else{if(this.pointerDown=!0,this.endCancel(),this.setLastPointerPosition(e),this.previewColor=e.button===2?`secondary`:`primary`,t||this.endText(),this.tool?.onPointerDown){let{x:t,y:n}=this.getCoordinates(e);this.tool.onPointerDown(...this.getToolEventArgs(t,n),this.getScreenPosition(e))}e.preventDefault()}}endText(){this.drawingContext.text.active=!1,fo(this.drawingContext),this.textArea?.commitTextBox(),O(this)}onPointerMove(e){this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e);this.inCanvas&&this.dispatchCoordinates(t,n),this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n)),this.pointerDown&&this.tool?.onPointerMove&&this.tool.onPointerMove(...this.getToolEventArgs(t,n),this.getScreenPosition(e)),this.updateCursor()}onPointerUp(e){if(this.pictureDrag){e.pointerId===this.pictureDrag.pointerId&&this.releasePictureHandle(e);return}if(e.pointerId===this.textBoxPointer&&(this.textBoxPointer=void 0),!this.pointerDown){this.cancelled&&(this.setLastPointerPosition(e),this.endCancel());return}this.setLastPointerPosition(e);let{x:t,y:n}=this.getCoordinates(e),r=this.tool?.onPointerUp?.(...this.getToolEventArgs(t,n),this.getScreenPosition(e));this.dispatchCoordinates(t,n),this.textBoxHeld=!1,this.updateCursor(),r?this.drawingContext.history?.commit():r!==!1&&this.drawingContext.history?.commitIfChanged(),this.pointerDown=!1,this.tool?.onPointerHover&&this.tool.onPointerHover(...this.getToolEventArgs(t,n))}cancel(){if(this.pictureDrag){this.cancelPictureDrag();return}let{history:e,previewContext:t,selection:n,text:r}=this.drawingContext,i=this.pointerDown;if(this.pointerDown=!1,!i&&r.active?this.textArea?.discardTextBox():!i&&n?this.finishTool():i?this.tool?.onDragCancel?.(this.drawingContext)||(this.tool?.onCancel?.(this.drawingContext),j(t),e?.revert()):this.tool?.onCancel?.(this.drawingContext),i&&(this.cancelled=!0,this.toolCursor=void 0,this.updateCursor()),this.textBoxHeld?(this.textBoxHeld=!1,this.updateCursor()):this.dispatchEvent(new CustomEvent(`area`,{bubbles:!0,composed:!0})),this.lastPointerPosition){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition);this.dispatchCoordinates(e,t)}}pressPictureHandle(e,t){this.endCancel(),this.pictureDrag={handle:e,pointerId:t.pointerId,press:{x:t.clientX,y:t.clientY}},this.previewColor=`primary`,this.setLastPointerPosition(t);try{t.target.setPointerCapture(t.pointerId)}catch{}this.updateCursor(),t.preventDefault()}movePictureHandle(e){this.setLastPointerPosition(e);let t=this.pictureDrag,n={x:e.clientX,y:e.clientY};t&&(t.size||Ef(t.press,n))&&this.showPictureSize(this.getScreenPosition(e))}releasePictureHandle(e){this.movePictureHandle(e);let t=this.pictureDrag?.size;this.pictureDrag=void 0,N(this);let{canvas:n,history:r}=this.drawingContext;t&&(t.width!==n?.width||t.height!==n.height)&&(fd(this.drawingContext,t.width,t.height),r?.commit(),st(t)),this.requestUpdate(),this.updateCursor()}cancelPictureDrag(){this.cancelled=!0,this.discardPictureDrag()}discardPictureDrag(){this.pictureDrag=void 0,N(this),this.requestUpdate(),this.updateCursor()}onLostPointerCapture(e){e.pointerId===this.pictureDrag?.pointerId&&this.discardPictureDrag()}showPictureSize(e){let t=this.pictureDrag,{canvas:n,magnifierSize:r}=this.drawingContext;t&&n&&(t.size||(this.endText(),X(this.drawingContext),j(this.drawingContext.previewContext)),t.size=Df(t.handle,{width:n.width,height:n.height},e,r),this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0})),Tr(t.size.width,t.size.height,this),this.requestUpdate())}endCancel(){this.textBoxEnded=!1,this.cancelled&&(this.cancelled=!1,this.updateCursor())}onEscape(e){e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName.toLowerCase().startsWith(`paint-dialog`))||w()||this.cancelled||this.cancel()}isOtherButtonPressed({buttons:e}){return!!(e&(this.previewColor===`primary`?2:1))}setLastPointerPosition({clientX:e,clientY:t,shiftKey:n=!1,ctrlKey:r=!1,metaKey:i=!1}){r||=i,this.lastPointerPosition={clientX:e,clientY:t,shiftKey:n,ctrlKey:r},this.drawingContext.shiftKey=n,this.drawingContext.ctrlKey=r}dispatchCoordinates(e,t){if(this.textBoxHeld||this.isOverTextBox(e,t))return;let{canvas:n}=this.drawingContext,r=this.inCanvas&&n?{x:Math.max(0,Math.min(n.width,e)),y:Math.max(0,Math.min(n.height,t))}:void 0;this.dispatchEvent(new CustomEvent(`coordinate`,{detail:r,bubbles:!0,composed:!0}))}onPointerEnter(){this.inCanvas=!0,this.updateCursor()}updateCursor(){let{canvas:e,tool:t}=this.drawingContext;if(!e)return;let n=t.cursor??`default`,r;if(this.pictureDrag)r=Cf[this.pictureDrag.handle],n=r;else if(this.cancelled)n=`default`;else if(this.lastPointerPosition&&this.tool?.getCursor){let{x:e,y:t}=this.getCoordinates(this.lastPointerPosition),i=this.getScreenPosition(this.lastPointerPosition);r=this.tool.getCursor(e,t,this.drawingContext,i),n=r??n}e.style.cursor=n,this.textBoxHeld&&r?this.textArea?.style.setProperty(`--held-cursor`,r):this.textArea?.style.removeProperty(`--held-cursor`),this.scrollContainer&&(this.scrollContainer.style.cursor=r??``),e.parentElement&&e.parentElement.classList.toggle(`fixed-cursor`,!!r||this.cancelled)}onMarginPointerDown(e){let t=this.getPictureHandle(e);this.isOnFrameInMargin(e)?this.onPointerDown(e):t&&e.button===0&&!this.pointerDown&&!this.pictureDrag&&this.pressPictureHandle(t,e)}onMarginContextMenu(e){(this.isOnFrameInMargin(e)||this.getPictureHandle(e))&&e.preventDefault()}getPictureHandle({target:e}){return e instanceof HTMLElement?wf(e.dataset.handle):void 0}isOnFrameInMargin(e){let{canvas:t,magnifierSize:n,selection:r}=this.drawingContext;return!t||e.target===t?!1:r?!!Ga(Ua(r,n),this.getScreenPosition(e)):this.isOnTextBoxFrame(e)}openSelectionMenu({point:e,onPress:t}){let{canvas:n,magnifierSize:r}=this.drawingContext;if(!n)return;t&&(this.pointerDown=!1);let{left:i,top:a}=n.getBoundingClientRect();this.dispatchEvent(new CustomEvent(`open-context-menu`,{detail:{x:i+e.x*r,y:a+e.y*r},bubbles:!0,composed:!0}))}onPointerLeave(e){this.inCanvas=!1,this.toolCursor=void 0,this.magnifierFrame=void 0,e&&this.isOverTextBox(...this.getTextBoxPixel(e))||this.dispatchEvent(new CustomEvent(`coordinate`,{bubbles:!0,composed:!0}))}releaseTextBox(){this.textBoxHeld&&(this.endTextBoxDrag(!0),this.textBoxEnded=!0)}onTextBoxPointerCancel({pointerId:e}){e===this.textBoxPointer&&(this.textBoxPointer=void 0,this.endTextBoxDrag(!1),this.endCancel())}endTextBoxDrag(e){let t=this.lastPointerPosition;if(!this.textBoxHeld||!t)return;let{x:n,y:r}=this.getCoordinates(t);this.tool?.onPointerUp?.(...this.getToolEventArgs(n,r),this.getScreenPosition(t)),this.pointerDown=!1,this.textBoxHeld=!1,this.cancelled=e,this.updateCursor()}isOnTextBoxFrame(e){let{magnifierSize:t,text:n}=this.drawingContext,r=F(n);return!!r&&!!Ao(r,t,this.getScreenPosition(e))}isOverTextBox(e,t){let{magnifierSize:n,text:r}=this.drawingContext,i=F(r);if(!i)return!1;let a=e>=i.x&&e<i.x+i.width&&t>=i.y&&t<i.y+i.height,o={x:e*n,y:t*n};return a||!!Ao(i,n,o)}getTextBoxPixel(e){let{x:t,y:n}=this.getCoordinates(e);return[t,n]}getScreenPosition({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:e-n,y:t-r}}getCoordinates({clientX:e,clientY:t}){if(!this.drawingContext.canvas)throw Error(`Canvas not initialized yet.`);let{left:n,top:r}=this.drawingContext.canvas.getBoundingClientRect();return{x:Math.floor((e-n)/this.drawingContext.magnifierSize),y:Math.floor((t-r)/this.drawingContext.magnifierSize)}}};C([b()],Z.prototype,`drawingContext`,void 0),C([b({attribute:!1})],Z.prototype,`inCanvas`,void 0),C([b({attribute:!1})],Z.prototype,`tool`,void 0),C([b({attribute:!1})],Z.prototype,`canvasWidth`,void 0),C([b({attribute:!1})],Z.prototype,`canvasHeight`,void 0),C([S(`paint-text-area`)],Z.prototype,`textArea`,void 0),C([x()],Z.prototype,`toolCursor`,void 0),C([x()],Z.prototype,`magnifierFrame`,void 0),C([x()],Z.prototype,`scrollBars`,void 0),C([S(`div.frame`)],Z.prototype,`frame`,void 0),C([S(`div.scroll-container`)],Z.prototype,`scrollContainer`,void 0),C([S(`div.document`)],Z.prototype,`documentArea`,void 0),C([S(`paint-scroll-bar[orientation="horizontal"]`)],Z.prototype,`horizontalScrollBar`,void 0),C([S(`paint-scroll-bar[orientation="vertical"]`)],Z.prototype,`verticalScrollBar`,void 0),Z=C([y(`paint-canvas`)],Z);function Uf(e,{position:t,visible:n,content:r}){e&&(e.position=t,e.visible=n,e.content=r)}var Wf=class extends v{constructor(...e){super(...e),this.drawingContext=I}static get styles(){return o`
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
    `}render(){return g`
      <paint-color-switcher
        primaryColor="${this.drawingContext.colors.primary}"
        secondaryColor="${this.drawingContext.colors.secondary}"
        ?blackAndWhite="${this.drawingContext.blackAndWhite}"
        @pointerdown="${e=>this.swapColors(e)}"
      >
      </paint-color-switcher>
      ${this.drawingContext.palette.map((e,t)=>g` <paint-color-picker
            .index="${t}"
            .drawingContext="${this.drawingContext}"
          >
          </paint-color-picker>`)}
    `}swapColors({pointerType:e}){if([`pen`,`touch`].includes(e)){let{primary:e,secondary:t}=this.drawingContext.colors;this.drawingContext.colors.primary=t,Aa(this.drawingContext,e),O(this)}}};C([b()],Wf.prototype,`drawingContext`,void 0),Wf=C([y(`paint-color-box`)],Wf);function Gf(e,t,n){let r=A(e);if(!r)return;let{path:i,size:a}=xr(cr(r),t,n);return g`<svg
    width="${a}"
    height="${a}"
    viewBox="0 0 ${a} ${a}"
    shape-rendering="crispEdges"
    style="position: absolute; left: 0; top: 0; display: block"
  >
    <rect width="${a}" height="${a}" fill="#fff" />
    <path d="${i}" fill="#000" />
  </svg>`}var Kf=13,qf=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.index=0,this.onEditColor=()=>{let e=this.drawingContext.selectedPaletteIndex;this.index===e&&this.openColorPicker()}}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,()=>{this.dispatchColorEvent(`primary`)}),this.addEventListener(`contextmenu`,e=>{this.dispatchColorEvent(`secondary`),e.preventDefault()}),this.addEventListener(`dblclick`,()=>{this.openColorPicker()}),this.drawingContext.element?.addEventListener(`edit-color`,this.onEditColor)}disconnectedCallback(){super.disconnectedCallback(),this.drawingContext.element?.removeEventListener(`edit-color`,this.onEditColor)}get color(){return this.drawingContext.palette[this.index]}static get styles(){return o`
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
    `}openColorPicker(){try{this.colorInput.showPicker()}catch{this.colorInput.focus(),this.colorInput.click()}}onChange(e){let t=e.target;this.drawingContext.palette[this.index]=t.value,this.drawingContext.colors.primary=t.value,O(this)}dispatchColorEvent(e){this.drawingContext.selectedPaletteIndex=this.index,e===`secondary`?Aa(this.drawingContext,this.color):this.drawingContext.colors.primary=this.color,O(this)}render(){let e=this.drawingContext.blackAndWhite?Gf(this.color,Kf,1):void 0;return g`<div
        class="frame"
        style="${E({"background-color":this.color})}"
      >
        ${e}
      </div>
      <input type="color" .value="${this.color}" @change="${this.onChange}" />`}};C([b()],qf.prototype,`drawingContext`,void 0),C([b({type:Number})],qf.prototype,`index`,void 0),C([S(`input`)],qf.prototype,`colorInput`,void 0),qf=C([y(`paint-color-picker`)],qf);var Jf=11,Yf=class extends v{constructor(...e){super(...e),this.primaryColor=``,this.secondaryColor=``,this.blackAndWhite=!1}static get styles(){return o`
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
    `}render(){return g`
      <div class="frame">
        <div class="color primary">
          <div
            style="${E({"background-color":this.primaryColor})}"
          >
            ${this.renderPattern(this.primaryColor)}
          </div>
        </div>
        <div class="color secondary">
          <div
            style="${E({"background-color":this.secondaryColor})}"
          >
            ${this.renderPattern(this.secondaryColor)}
          </div>
        </div>
      </div>
    `}renderPattern(e){return this.blackAndWhite?Gf(e,Jf,0):void 0}};C([b()],Yf.prototype,`primaryColor`,void 0),C([b()],Yf.prototype,`secondaryColor`,void 0),C([b({type:Boolean})],Yf.prototype,`blackAndWhite`,void 0),Yf=C([y(`paint-color-switcher`)],Yf);function Xf(e,t,n){let r={ArrowDown:t+1,ArrowUp:t-1,PageDown:Math.max(t,0)+4,PageUp:t-4,Home:0,End:n-1};if(e in r&&n!==0)return Math.min(Math.max(r[e],0),n-1)}function Zf(e,t,n){let r=n.toLocaleLowerCase();for(let n=1;n<=e.length;n++){let i=(t+n)%e.length;if(e[i].toLocaleLowerCase().startsWith(r))return i}}function Qf(e,t,n){let r=Math.max(0,n-5);return e<t?e:e>=t+5?Math.min(e-5+1,r):Math.min(t,r)}var Q=class extends v{constructor(...e){super(...e),this.entries=[],this.value=``,this.editable=!1,this.symbol=!1,this.rowHeight=13,this.open=!1,this.highlighted=-1,this.first=0,this.keyed=!1,this.documentPointerDown=e=>{e.composedPath().includes(this)||this.closeList()}}static get styles(){return o`
      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one.
       */
      :host {
        position: relative;
        display: block;
        box-sizing: border-box;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face),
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
       * even number; while its list is open it is plain. The highlighted
       * entry of the font list has the same frame.
       */
      :host(:not([open])) div.field:focus .text,
      :host(:not([editable])) .entry.highlighted {
        border: 1px solid transparent;
        background:
          linear-gradient(var(--highlight), var(--highlight)) padding-box,
          conic-gradient(
              black 25%,
              rgb(255 255 0) 0 50%,
              black 0 75%,
              rgb(255 255 0) 0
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

      .arrow {
        flex: none;
        width: 16px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face),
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
    `}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}focus(){let{field:e}=this;e?.focus({preventScroll:!0}),e instanceof HTMLInputElement&&e.select()}takeText(){let e=this.field;if(e instanceof HTMLInputElement&&e.value!==this.value)return e.value}reset(){let e=this.field;e instanceof HTMLInputElement&&(e.value=this.value)}willUpdate(e){super.willUpdate(e);let t=e.get(`entries`);if(!t||!this.open)return;let n=e=>e<0?e:this.entries.indexOf(t[e]);this.highlighted=n(this.highlighted);let r=Math.max(0,n(this.first));this.first=Qf(Math.max(0,this.highlighted),r,this.entries.length)}updated(e){super.updated(e);let t=this.field;e.has(`value`)&&t instanceof HTMLInputElement&&t.value!==this.value&&(t.value=this.value)}render(){return g`<div class="inner">
        ${this.editable?g`<input
                class="field"
                .value="${this.value}"
                @keydown="${this.onKeyDown}"
                @blur="${this.onInputBlur}"
              />`:g`<div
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
      ${this.open?this.renderList():``}`}renderSymbol(){return this.symbol?g`<svg class="symbol" viewBox="0 0 12 12">
      <path
        fill="#808080"
        d="M0,0h8v1H0zM0,1h2v1H0zM3,1h2v1H3zM6,1h2v1H6zM0,2h1v2H0zM3,2h2v1H3zM7,2h1v1H7zM3,3h1v4H3zM3,7h2v1H3zM1,8h6v1H1z"
      />
      <path
        fill="#000"
        d="M4,3h8v1H4zM4,4h2v1H4zM7,4h2v1H7zM10,4h2v1H10zM4,5h1v2H4zM7,5h3v2H7zM11,5h1v2H11zM7,7h2v4H7zM5,11h6v1H5z"
      />
    </svg>`:g``}renderList(){let e=this.entries.slice(this.first,this.first+5),t=`${this.rowHeight}px`;return g`<div
      class="list"
      style="${E({height:`${5*this.rowHeight+2}px`})}"
      @pointerdown="${this.keepFocus}"
    >
      <div class="entries">
        ${e.map((e,n)=>g`<div
              class="entry ${this.first+n===this.highlighted?`highlighted`:``}"
              style="${E({height:t})}"
              @pointermove="${()=>this.highlighted=this.first+n}"
              @click="${()=>this.choose(this.first+n)}"
            >
              ${this.renderSymbol()}${e}
            </div>`)}
      </div>
      ${this.entries.length>5?g`<paint-scroll-bar
              .position="${this.first}"
              .visible="${5}"
              .content="${this.entries.length}"
              @scroll-position="${e=>this.first=e.detail}"
            ></paint-scroll-bar>`:``}
    </div>`}keepFocus(e){e.preventDefault(),this.focus()}onPress(e){if(e.button===0){if(this.keepFocus(e),this.open){let e=this.field;e instanceof HTMLInputElement&&!this.keyed&&(e.value=``),this.closeList()}else this.openList()}}openList(){let e=this.entries.indexOf(this.value);this.highlighted=this.editable?-1:e,this.keyed=!1;let t=this.field;t instanceof HTMLInputElement&&t.select(),this.first=Qf(Math.max(0,e),Math.max(0,e),this.entries.length),this.open=!0,document.addEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}closeList(){this.open=!1,document.removeEventListener(`pointerdown`,this.documentPointerDown,{capture:!0})}highlight(e){e===this.highlighted||e<0||(this.highlighted=e,this.keyed=!0,this.first=Qf(e,this.first,this.entries.length),this.showEntry(e),this.editable||this.tell(`entry-highlight`,this.entries[e]))}choose(e){this.closeList(),e>=0&&(this.showEntry(e),this.tell(`entry-choose`,this.entries[e]))}showEntry(e){let t=this.field;t instanceof HTMLInputElement&&(t.value=this.entries[e],t.select())}tell(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onKeyDown(e){if(e.altKey||e.ctrlKey||e.metaKey)return;if(!this.open){this.onClosedKey(e);return}let{key:t}=e;if(t===`Escape`||t===`Tab`)this.closeList();else{if(t===`Enter`)this.editable?this.closeList():this.choose(this.highlighted);else{let e=this.getEntryAfter(t);if(e===void 0)return;this.highlight(e)}e.preventDefault(),e.stopPropagation()}}onClosedKey(e){if(this.editable)return;this.highlighted=this.entries.indexOf(this.value);let t=this.getEntryAfter(e.key);t!==void 0&&(this.highlight(t),e.preventDefault())}getEntryAfter(e){let{editable:t,entries:n,field:r,highlighted:i}=this;if(t&&(e===`Home`||e===`End`))return;let a=i<0&&r instanceof HTMLInputElement?n.indexOf(r.value):i,o=e.length===1&&!t;return Xf(e,a,n.length)??(o?Zf(n,a,e):void 0)}onInputBlur(){if(this.closeList(),!this.isConnected||!document.hasFocus())return;let e=this.takeText();e!==void 0&&this.tell(`field-commit`,e)}};C([b({attribute:!1})],Q.prototype,`entries`,void 0),C([b()],Q.prototype,`value`,void 0),C([b({type:Boolean,reflect:!0})],Q.prototype,`editable`,void 0),C([b({type:Boolean,reflect:!0})],Q.prototype,`symbol`,void 0),C([b({type:Number})],Q.prototype,`rowHeight`,void 0),C([b({type:Boolean,reflect:!0})],Q.prototype,`open`,void 0),C([x()],Q.prototype,`highlighted`,void 0),C([x()],Q.prototype,`first`,void 0),C([S(`.field`)],Q.prototype,`field`,void 0),Q=C([y(`paint-combo-box`)],Q);var $f=class extends v{static get styles(){return o`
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
    `}render(){return g``}};$f=C([y(`paint-grid`)],$f);var ep=class extends v{static get styles(){return o`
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
    `}render(){return g``}};ep=C([y(`paint-handle`)],ep);var tp=class extends v{static get styles(){return o`
      :host {
        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        display: flex;
        align-items: flex-end;
      }
    `}render(){return g`<slot></slot>`}};tp=C([y(`paint-inset-container`)],tp);function np({instance:e,entries:t},n){return!!(t||e&&(!e.canExecute||e.canExecute(n)))}function rp(e,t,{key:n,ctrlKey:r,metaKey:i},a){switch(n){case`ArrowDown`:return ip(e,t,1);case`ArrowUp`:return ip(e,t,-1);case`Enter`:return ap(e[t],t,a);case`Escape`:case`Alt`:case`F10`:return{type:`close`}}if(n.length!==1||r||i)return{type:`none`};let o=e.some(e=>!(`separator`in e)&&e.mnemonic),s=o?({mnemonic:e})=>e??``:({caption:e})=>e.charAt(0),c=e.flatMap((e,t)=>!(`separator`in e)&&s(e).toLowerCase()===n.toLowerCase()?[t]:[]);return!o&&c.length>1?{type:`close`}:c.length===0?{type:`none`}:ap(e[c[0]],c[0],a)}function ip(e,t,n){let r=e.length,i=t<0&&n<0?r:t;for(let t=0;t<r;t++)if(i=(i+n+r)%r,!(`separator`in e[i]))return{type:`highlight`,index:i};return{type:`none`}}function ap(e,t,n){return e&&!(`separator`in e)&&n(e)?{type:`choose`,index:t}:{type:`close`}}var op=class extends v{static get styles(){return o`
      :host {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: var(--z-index-menu);
        display: inline-block;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-face);
        border-left: 1px solid var(--button-face);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      :host(.submenu) {
        top: -3px;
        left: 100%;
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

      paint-ruler {
        grid-column: 1 / span 4;
        margin: 1px 0;
      }

      .menu-entry {
        display: contents;
      }

      .menu-entry span {
        box-sizing: border-box;
        padding: 2px 0;
        position: relative;
      }

      .menu-entry span .mnemonic {
        text-decoration: underline;
      }

      .menu-entry:not(.highlighted) paint-menu {
        display: none;
      }

      .menu-entry .selection svg {
        height: 9px;
        width: 9px;
        margin-left: 6px;
      }

      .menu-entry .opener svg {
        height: 7px;
        width: 4px;
        margin-left: 10px;
      }

      .menu-entry span.shortcut {
        padding-left: 9px;
      }

      .menu-entry span {
        fill: var(--button-text);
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
    `}constructor(){super(),this.entries=[],this.drawingContext=I,this.hideShortcuts=!1,this.highlighted=-1,this.addEventListener(`click`,e=>e.stopPropagation()),this.addEventListener(`action-executed`,()=>this.highlighted=-1)}render(){return g` <div
      class="frame"
      role="menu"
      tabindex="-1"
      aria-label="${this.label??_}"
      aria-activedescendant="${this.highlighted<0?_:`entry-${this.highlighted}`}"
    >
      ${this.entries.map((e,t)=>this.getMenuEntry(e,t))}
    </div>`}getMenuEntry(e,t){if(`separator`in e)return g` <paint-ruler role="separator"></paint-ruler>`;let n=!!e.instance?.isChecked;return g`
      <div
        id="entry-${t}"
        class="${this.getEntryClass(e,t)}"
        role="${n?`menuitemcheckbox`:`menuitem`}"
        aria-checked="${n?this.isChecked(e):_}"
        aria-disabled="${this.isDisabled(e)}"
        aria-haspopup="${e.entries?`menu`:_}"
        aria-expanded="${e.entries?t===this.highlighted:_}"
        aria-label="${e.entries?e.caption:_}"
        @click="${()=>this.execute(e)}"
        @pointerup="${t=>this.onPointerUp(t,e)}"
        @pointerenter="${()=>this.highlightUnderPointer(t)}"
        @pointermove="${()=>this.highlightUnderPointer(t)}"
        @pointerdown="${()=>this.highlightUnderPointer(t)}"
        @pointerleave="${()=>this.highlight(-1)}"
      >
        <span class="selection">
          ${this.isChecked(e)?g` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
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
        <span>${It(e.caption,e.mnemonic)}</span>
        ${this.renderShortcut(e)}
        <span class="opener">
          ${e.entries?g` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                <paint-menu
                  class="submenu"
                  .label="${e.caption}"
                  .entries="${e.entries}"
                  .drawingContext="${this.drawingContext}"
                ></paint-menu>`:``}
        </span>
      </div>
    `}isChecked(e){return!!(e.instance?.isChecked&&e.instance.isChecked(this.drawingContext))}isDisabled(e){return!np(e,this.drawingContext)}handleKey(e){let t=rp(this.entries,this.highlighted,e,e=>np(e,this.drawingContext));return t.type===`highlight`?this.highlight(t.index):t.type===`choose`&&this.execute(this.entries[t.index]),t.type===`close`}takeFocus(){this.renderRoot.querySelector(`div.frame`)?.focus({preventScroll:!0})}getEntryClass(e,t){return[`menu-entry`,this.isDisabled(e)?`disabled`:``,t===this.highlighted?`highlighted`:``].join(` `)}highlight(e){this.highlighted=e;let t=this.entries[e];this.setHelpText(t&&`helpText`in t?t.helpText:void 0)}highlightUnderPointer(e){this.highlighted!==e&&this.highlight(e)}onPointerUp(e,t){e.button===2&&this.execute(t)}renderShortcut({shortcut:e}){return this.hideShortcuts||!e?g`<span></span>`:g`<span class="shortcut">${e}</span>`}execute(e){!this.isDisabled(e)&&e.instance?.execute&&(this.dispatchEvent(new CustomEvent(`invoke-action`,{detail:e.instance.execute.bind(e.instance),bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`action-executed`,{bubbles:!0,composed:!0})))}setHelpText(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e,bubbles:!0,composed:!0}))}};C([b()],op.prototype,`entries`,void 0),C([b()],op.prototype,`drawingContext`,void 0),C([b({type:Boolean})],op.prototype,`hideShortcuts`,void 0),C([b()],op.prototype,`label`,void 0),C([x()],op.prototype,`highlighted`,void 0),op=C([y(`paint-menu`)],op);var sp=class extends v{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        display: flex;
        height: 20px;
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

      li.active {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      li.disabled {
        color: var(--canvas);
        text-shadow: 1px 1px 0 var(--highlight-text);
      }

      li.active.disabled {
        color: var(--canvas);
        text-shadow: none;
      }

      paint-menu {
        display: none;
      }

      li.active paint-menu {
        display: block;
      }

      span.mnemonic {
        text-decoration: underline;
      }
    `}constructor(){super(),this.entries=[],this.drawingContext=I,this.activeMenu=null,document.addEventListener(`click`,()=>this.activeMenu=null),this.addEventListener(`action-executed`,()=>this.activeMenu=null)}render(){return g`
      <ul @click="${e=>e.stopPropagation()}">
        ${this.entries.map(e=>g`
            <li
              @click="${()=>this.onClick(e)}"
              @pointerenter="${()=>this.onPointerEnter(e)}"
              @pointerleave="${()=>this.onPointerLeave()}"
              class="${this.activeMenu===e?`active`:``}"
            >
              ${It(e.caption,e.mnemonic)}
              <paint-menu
                .label="${e.caption}"
                .entries="${e.entries}"
                .drawingContext="${this.drawingContext}"
              >
              </paint-menu>
            </li>
          `)}
      </ul>
    `}onClick(e){this.activeMenu=this.activeMenu===e?null:e}onPointerEnter(e){this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:e.helpText,bubbles:!0,composed:!0})),this.activeMenu&&=e}onPointerLeave(){this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0}))}};C([b()],sp.prototype,`entries`,void 0),C([b()],sp.prototype,`drawingContext`,void 0),C([b({attribute:!1})],sp.prototype,`activeMenu`,void 0),sp=C([y(`paint-menu-bar`)],sp);var cp=class extends v{static get styles(){return o`
      :host {
        display: block;
        border-top: 1px solid var(--button-dark);
        border-bottom: 1px solid var(--button-light);
      }
    `}render(){return g``}};cp=C([y(`paint-ruler`)],cp);var lp=400,up=60,$=class extends v{constructor(...e){super(...e),this.orientation=`vertical`,this.position=0,this.visible=0,this.content=0,this.frozen=!1,this.length=0,this.resizeObserver=new ResizeObserver(([e])=>{let{width:t,height:n}=e.contentRect;this.length=Math.round(this.isVertical?n:t)}),this.onPointerDown=e=>{if(e.preventDefault(),e.button!==0||this.pressedPart||this.frozen)return;this.pointerId=e.pointerId,this.setPointerCapture(e.pointerId),this.pointer=this.getPointer(e);let t=this.getPart(this.pointer.along);if(this.pressedPart=t,t===`thumb`){let e=If(this.trackLength,this.metrics);this.drag={pointer:this.pointer.along,offset:e?.offset??0,position:this.position}}else this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),lp)},this.onPointerMove=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),e.buttons&1?(this.pointer=this.getPointer(e),this.drag&&this.moveThumb(this.drag,this.pointer)):this.endPress())},this.onPointerUp=e=>{this.pressedPart&&e.pointerId===this.pointerId&&(e.stopPropagation(),this.endPress())},this.onKeyDown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||this.frozen)return;let t=Bf(e.key,this.isVertical,this.metrics);t!==void 0&&(e.preventDefault(),e.stopPropagation(),this.requestPosition(t))},this.onContextMenu=e=>{e.preventDefault()}}static get styles(){return o`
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
       * their outer edge. The outer edge is the button face along the top
       * and the left. The bottom and the right reach into the corners.
       */
      div.button,
      div.thumb {
        box-sizing: border-box;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face),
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
    `}get isVertical(){return this.orientation===`vertical`}get metrics(){let{position:e,visible:t,content:n}=this;return{position:e,visible:t,content:n}}get arrowLength(){return Ff(this.length)}get trackLength(){return Math.max(0,this.length-2*this.arrowLength)}get thumb(){if(this.frozen)return;let e=If(this.trackLength,this.metrics);return e&&this.dragOffset!==void 0?{...e,offset:this.dragOffset}:e}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`scrollbar`),this.tabIndex=0,this.resizeObserver.observe(this),this.addEventListener(`keydown`,this.onKeyDown),this.addEventListener(`pointerdown`,this.onPointerDown),this.addEventListener(`pointermove`,this.onPointerMove),this.addEventListener(`pointerup`,this.onPointerUp),this.addEventListener(`pointercancel`,this.onPointerUp),this.addEventListener(`lostpointercapture`,this.onPointerUp),this.addEventListener(`contextmenu`,this.onContextMenu)}disconnectedCallback(){super.disconnectedCallback(),this.resizeObserver.disconnect(),this.endPress()}updated(e){e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation),this.setAttribute(`aria-valuemin`,`0`),this.setAttribute(`aria-valuemax`,`${Nf(this.metrics)}`),this.setAttribute(`aria-valuenow`,`${Pf(this.position,this.metrics)}`)}render(){let e=this.isVertical;return g`
      ${this.renderButton(`start`,e?`M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z`:`M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z`)}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(`end`,e?`M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z`:`M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z`)}
    `}renderButton(e,t){let n=E({[this.isVertical?`height`:`width`]:`${this.arrowLength}px`});return g`
      <div class="button ${this.pressedPart===e&&this.isPressOver(e)?`pressed`:``}" style="${n}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="${t}" />
        </svg>
      </div>
    `}renderThumb(){let{thumb:e}=this;return e?g`<div
      class="thumb"
      style="${E(this.getTrackSpan(e.offset,e.length))}"
    ></div>`:g``}renderHeldTrack(){let{pressedPart:e,thumb:t}=this;return!t||e!==`track-before`&&e!==`track-after`||!this.isPressOver(e)?g``:g`<div class="held-track" style="${E(e===`track-before`?this.getTrackSpan(0,t.offset):this.getTrackSpan(t.offset+t.length,this.trackLength-t.offset-t.length))}"></div>`}getTrackSpan(e,t){return this.isVertical?{top:`${e}px`,height:`${t}px`}:{left:`${e}px`,width:`${t}px`}}getPart(e){let{arrowLength:t}=this;if(e<t)return`start`;if(e>=this.length-t)return`end`;let n=If(this.trackLength,this.metrics),r=n?Vf(e-t,n):0;return r===0?n?`thumb`:`track-after`:r<0?`track-before`:`track-after`}isPressOver(e){let{pointer:t}=this;return t?t.across>=0&&t.across<16&&t.along>=0&&t.along<this.length&&this.getPart(t.along)===e:!1}getPointer({clientX:e,clientY:t}){let{left:n,top:r}=this.getBoundingClientRect(),i=e-n,a=t-r;return this.isVertical?{along:a,across:i}:{along:i,across:a}}repeat(){this.step(),this.repeatTimer=setTimeout(()=>this.repeat(),up)}step(){let{pressedPart:e}=this;if(!e||!this.isPressOver(e))return;let t=e===`start`||e===`end`?Rf(this.metrics):zf(this.metrics),n=e===`start`||e===`track-before`;this.requestPosition(this.position+(n?-t:t))}moveThumb(e,t){let n=If(this.trackLength,this.metrics);if(!n)return;let r=Af.across*16,i=Af.along*16;if(!(t.across>=-r&&t.across<16+r&&t.along>=-i&&t.along<this.length+i)){this.dragOffset=e.offset,this.restorePosition(e.position);return}let a=this.trackLength-n.length,o=e.offset+t.along-e.pointer;this.dragOffset=Math.min(a,Math.max(0,Math.round(o))),this.dragOffset===e.offset?this.restorePosition(e.position):this.requestPosition(Lf(this.dragOffset,this.trackLength,n.length,this.metrics))}endPress(){clearTimeout(this.repeatTimer),this.repeatTimer=void 0,this.pressedPart=void 0,this.pointer=void 0,this.drag=void 0,this.dragOffset=void 0;let{pointerId:e}=this;this.pointerId=void 0,e!==void 0&&this.hasPointerCapture(e)&&this.releasePointerCapture(e)}requestPosition(e){this.restorePosition(Pf(e,this.metrics))}restorePosition(e){e!==this.position&&this.dispatchEvent(new CustomEvent(`scroll-position`,{detail:e}))}};C([b({reflect:!0})],$.prototype,`orientation`,void 0),C([b({attribute:!1})],$.prototype,`position`,void 0),C([b({attribute:!1})],$.prototype,`visible`,void 0),C([b({attribute:!1})],$.prototype,`content`,void 0),C([b({type:Boolean,reflect:!0})],$.prototype,`frozen`,void 0),C([x()],$.prototype,`length`,void 0),C([x()],$.prototype,`pressedPart`,void 0),C([x()],$.prototype,`pointer`,void 0),C([x()],$.prototype,`dragOffset`,void 0),$=C([y(`paint-scroll-bar`)],$);var dp=class extends v{constructor(...e){super(...e),this.helpText=``,this.coordinateText=``,this.areaText=``}static get styles(){return o`
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        height: 23px;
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
    `}render(){return g`
      <paint-inset-container>${this.helpText}</paint-inset-container>
      <paint-inset-container class="tool">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAAOklEQVQokWPAAv5jE8QGmIhVSHXNFIP/SJiBAZX+z4BdnIGUsCEaEGsiVnV0iapB5uchbjN+moHhPwBmmBjumUjVpgAAAABJRU5ErkJggg=="
          alt=""
        />
        ${this.coordinateText}
      </paint-inset-container>
      <paint-inset-container class="tool">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPAQMAAAABGAcJAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAChJREFUCB1jYBJiYOJiYPoHJoUYgODXKhCpxMSgACZXMDAUgdm/VgEAbW0GLYF8fC8AAAAASUVORK5CYII="
          alt=""
        />
        ${this.areaText}
      </paint-inset-container>
    `}};C([b()],dp.prototype,`helpText`,void 0),C([b()],dp.prototype,`coordinateText`,void 0),C([b()],dp.prototype,`areaText`,void 0),dp=C([y(`paint-status-bar`)],dp);function fp(e){return{...e,mnemonic:void 0}}var pp=[fp(vd),{separator:!0},fp(yd),fp(bd),fp(xd),fp(Sd),fp(Cd),{separator:!0},fp(gf)];function mp(e=document){let t=e.activeElement;for(;t;){if(t.localName===`paint-dialog-text-toolbar`)return!0;t=t.shadowRoot?.activeElement??null}return!1}function hp(e,t,n){let r=[],i=0;for(let a of e.split(`
`)){for(let e of gp(a,t,n))r.push({start:i+e.start,text:e.text});i+=a.length+1}return r}function gp(e,t,n){let r=[],i=0;for(;i<e.length&&n(e.slice(i))>t;){let a=vp(e,i,_p(e,i,t,n));r.push({start:i,text:e.slice(i,a)}),i=a}return(i<e.length||r.length===0)&&r.push({start:i,text:e.slice(i)}),r}function _p(e,t,n,r){let i=yp(e,t);for(let a=yp(e,i);a<=e.length&&r(e.slice(t,a))<=n;a=yp(e,a))i=a;return i}function vp(e,t,n){if(e[n]===` `)return e[n-1]===` `?n:n+1;let r=e.lastIndexOf(` `,n-1)+1;return r>t?r:n}function yp(e,t){return t+((e.codePointAt(t)??0)>65535?2:1)}function bp(e,t){let n=0;for(;n+1<e.length&&e[n+1].start<=t;)n++;return{line:n,column:t-e[n].start}}function xp(e,t,n,{inputType:r,data:i}){let a=r===`insertLineBreak`||r===`insertParagraph`?`
`:i;if(!(r.startsWith(`insert`)&&r!==`insertCompositionText`)||a===null)return;let o=a.split(/\r\n?/).join(`
`);return e.slice(0,t)+o+e.slice(n)}function Sp(e,t){return Math.max(1,Math.min(1+Math.round(e),t-3))}function Cp(e,t){let{line:n}=bp(e,t.index),r=e[n-1],i=r&&r.start+r.text.length===e[n].start;return t.atLineEnd&&i&&e[n].start===t.index?n-1:n}function wp(e,t,n){return 1+Math.round(n(e.text.slice(0,t-e.start)))}function Tp(e,t){let{start:n,text:r}=e[t],i=n+r.length;return{index:i,atLineEnd:e[t+1]?.start===i}}function Ep(e,t,n,r){let{start:i,text:a}=e[t];for(let o=i;o<i+a.length;){let i=kp(e[t],o);if(n<wp(e[t],i,r))return{index:o};o=i}return Tp(e,t)}function Dp(e){return e===` `||e===`	`}function Op(e,t){let n=e[t],r=e[t-1];return n===`
`||!Dp(n)&&(Dp(r)||r===`
`)}function kp({start:e,text:t},n){return n+((t.codePointAt(n-e)??0)>65535?2:1)}function Ap(e,t,n){let r=n>0?t:t-2,i=(e.codePointAt(r)??0)>65535?2:1;return Math.max(0,Math.min(e.length,t+n*i))}function jp(e,t,n,r,i){let a=Cp(t,n);switch(r){case`left`:return{index:Ap(e,n.index,-1)};case`right`:return{index:Ap(e,n.index,1)};case`lineStart`:return{index:t[a].start};case`lineEnd`:return Tp(t,a);case`textStart`:return{index:0};case`textEnd`:return{index:e.length};case`wordLeft`:case`wordRight`:return{index:Mp(e,n.index,r===`wordRight`)};default:{let e=a+(r===`down`?1:-1);return e<0||e>=t.length?n:Ep(t,e,wp(t[a],n.index,i),i)}}}function Mp(e,t,n){let r=t;do r+=n?1:-1;while(r>0&&r<e.length&&!Op(e,r));return Math.max(0,Math.min(e.length,r))}function Np(e,t,n,r,i){let a=Math.max(0,Math.min(e.length-1,Math.floor(n/r))),{start:o,text:s}=e[a],c=o,l=1/0;for(let n=o;n<=o+s.length;n=kp(e[a],n)){let r=Math.abs(wp(e[a],n,i)-t);r<l&&(c=n,l=r)}return c===o+s.length?Tp(e,a):{index:c}}function Pp(e,t,n){let{start:r,text:i}=e;for(let a=r;a<r+i.length;){let r=kp(e,a);if(t<wp(e,r,n))return a;a=r}return r+i.length}function Fp(e,t,n,r,i,a){let o=Math.max(0,Math.min(t.length-1,Math.floor(r/i))),s=Pp(t[o],n,a),c=t=>t>=0&&t<e.length&&!Dp(e[t])&&e[t]!==`
`,l=Math.min(s,e.length);if(!c(l))for(;l>t[o].start&&Dp(e[l-1]);)l--;for(;l>0&&c(l-1);)l--;let u=l;for(;c(u);)u++;for(;u<e.length&&Dp(e[u]);)u++;return{start:l,end:u}}function Ip(e,t,n,r){let i=[];return e.forEach((e,a)=>{let o=Math.max(t,e.start),s=Math.min(n,e.start+e.text.length);s>o&&i.push({line:a,left:wp(e,o,r),right:wp(e,s,r)})}),i}var Lp={isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},Rp={click:Lp,released:{isLost:!0,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1},blocked:{isLost:!0,blocksTextCommands:!0,showsCaret:!1,keepsShortcuts:!1},sizeMessage:{isLost:!0,blocksTextCommands:!0,showsCaret:!0,keepsShortcuts:!0},fontsWindow:{isLost:!1,blocksTextCommands:!1,showsCaret:!1,keepsShortcuts:!1}};function zp(e){return Rp[e]}var Bp={ArrowLeft:[`left`,`wordLeft`],ArrowRight:[`right`,`wordRight`],ArrowUp:[`up`,void 0],ArrowDown:[`down`,void 0],Home:[`lineStart`,`textStart`],End:[`lineEnd`,`textEnd`]},Vp={z:`undo`,x:`cut`,c:`copy`,v:`paste`,l:`selectAll`};function Hp({key:e,code:t,ctrlKey:n,metaKey:r,shiftKey:i,altKey:a}){let o=n||r;if(a)return e===`Backspace`?{type:`undo`}:e===`Enter`||e===`Tab`?{type:`ignore`}:void 0;if(e in Bp)return Up(Bp[e][+!!o],i);if(o)return Wp(e,i);if(i&&e===`Delete`)return{type:`cut`};if(i&&e===`Insert`)return{type:`paste`};switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Tab`:return{type:`insert`,text:`	`};case`Backspace`:case`Delete`:return{type:`native`};case`Insert`:case`PageUp`:case`PageDown`:return{type:`ignore`}}return t===`NumpadAdd`||t===`NumpadSubtract`?{type:`ignore`}:void 0}function Up(e,t){return e?{type:`move`,move:e,extend:t}:{type:`ignore`}}function Wp(e,t){switch(e){case`Enter`:return{type:`insert`,text:`
`};case`Delete`:return{type:`deleteToLineEnd`};case`Insert`:return{type:`copy`};case`Backspace`:return{type:`ignore`}}let n=t?void 0:Vp[e.toLowerCase()];return n?{type:n}:void 0}function Gp({key:e,ctrlKey:t,metaKey:n,shiftKey:r},i){return i?n&&e.toLowerCase()===`v`:t&&e.toLowerCase()===`v`||r&&e===`Insert`}function Kp(e,t,n){let r=0,i=Math.min(e.length,t.length);for(;r<i&&r<n&&e[r]===t[r];)r++;let a=0;for(;a<i-r&&e[e.length-1-a]===t[t.length-1-a];)a++;return{start:r,removed:e.slice(r,e.length-a),inserted:t.slice(r,t.length-a)}}function qp(e,t){let n=!t.inserted;if(e?.canJoin&&!e.inserted&&n){if(t.start+t.removed.length===e.start)return{...t,removed:t.removed+e.removed,canJoin:!0};if(t.start===e.start)return{...t,removed:e.removed+t.removed,canJoin:!0}}return{...t,canJoin:!0}}function Jp(e,{start:t,removed:n,inserted:r}){return{text:e.slice(0,t)+n+e.slice(t+r.length),selectionStart:t,selectionEnd:t+n.length,undo:{start:t,removed:r,inserted:n,canJoin:!1}}}var Yp=530,Xp=`#000080`,Zp=`#ffffff`,Qp=class extends v{constructor(...e){super(...e),this.editingActive=!1,this.drawingContext=I,this.hasRoom=!0,this.keys=Lp}static get styles(){return o`
      /* The box is placed from the upper left corner of the picture. */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      textarea {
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
        animation: blink ${Yp*2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `}firstUpdated(e){if(super.firstUpdated(e),!this.textarea)throw Error(`Textarea not found.`);let t=this.textarea;lc(this),document.addEventListener(`focusin`,()=>this.updateCaret()),document.addEventListener(`focusout`,()=>requestAnimationFrame(()=>this.updateCaret())),t.addEventListener(`beforeinput`,e=>{e.inputType===`historyUndo`&&this.undo(),e.inputType.startsWith(`history`)&&(e.preventDefault(),e.stopImmediatePropagation())}),t.addEventListener(`beforeinput`,e=>this.keepTextBefore(e)),t.addEventListener(`compositionstart`,()=>{this.textBeforeComposition=this.getTextNow()}),t.addEventListener(`compositionend`,()=>{this.settleText(this.textBeforeComposition),this.textBeforeComposition=void 0,this.drawPreview(),this.updateCaret()});for(let e of[`dragstart`,`drop`])t.addEventListener(e,e=>e.preventDefault());t.addEventListener(`input`,e=>{this.growTextBox(e),requestAnimationFrame(()=>t.scrollTop=0),this.drawPreview()}),t.addEventListener(`keydown`,e=>{this.onKeyDown(e);let{element:t}=this.drawingContext,n=e.key===`Enter`&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.metaKey;t?.holdsTextBox&&n?(e.preventDefault(),t.releaseTextBox?.()):e.key===`Escape`&&this.mayDiscardOnEscape()&&this.discardTextBox()}),this.listenToPointer(t);for(let e of[`input`,`selectionchange`,`keyup`,`pointerup`])t.addEventListener(e,()=>this.updateCaret());t.addEventListener(`selectionchange`,()=>{this.drawingContext.text.active&&this.drawPreview()}),t.addEventListener(`focus`,()=>this.updateCaret()),t.addEventListener(`blur`,e=>{this.keepKeys(e),this.updateCaret()})}mayDiscardOnEscape(){let{element:e}=this.drawingContext,t=Qo(this.drawingContext);return!w()&&(!t||!!e?.endedTextBoxDrag)}keepKeys({relatedTarget:e}){let t=!e&&!w()&&!this.keys.isLost;this.drawingContext.text.active&&t&&this.textarea?.focus({preventScroll:!0})}getTextNow(){let{textarea:e}=this;if(!e)return;let{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i}=e;return{value:t,selectionStart:n,selectionEnd:r,selectionDirection:i,lines:this.countLines()}}keepTextBefore(e){if(w()||this.drawingContext.element?.holdsTextBox){e.preventDefault();return}let t=this.getTextNow(),n=t?xp(t.value,t.selectionStart,t.selectionEnd,e):void 0;t!==void 0&&n!==void 0&&this.getGrownHeight(t.lines,this.countLines(n))===void 0&&e.cancelable?e.preventDefault():this.textBefore=t}growTextBox({isComposing:e}){let t=this.textTaken&&{...this.textTaken,lines:this.countLines(this.textTaken.value)},n=this.textBefore??t;this.textBefore=void 0,e||this.settleText(n)}getGrownHeight(e,t){let{canvas:n,text:r}=this.drawingContext,i=F(r);if(!n||!i)return i?.height??0;let{pitch:a}=this.getFont(),o=xo(n,Yo(this.drawingContext));return this.hasRoom?So(i,e,t,a,o):ko(i,a,o)}measureRoom(){let{previewContext:e,text:t}=this.drawingContext,n=F(t);!e||!n?this.hasRoom=!0:(this.hasRoom=Do(n,Ko(e,t),this.getFont().pitch,t.reach),this.measuredSize={width:n.width,height:n.height})}measureRoomAgain(){let{previewContext:e,text:t}=this.drawingContext,n=F(t),r=this.measuredSize,i=!!n&&!!r&&(n.width!==r.width||n.height!==r.height);!this.hasRoom&&i&&e&&(this.measureRoom(),this.hasRoom&&this.textarea&&(this.textarea.value=``,this.forgetText()))}forgetText(){this.textTaken={value:``,selectionStart:0,selectionEnd:0,selectionDirection:`none`,lines:0},this.textUndo=void 0,this.caretAtLineEnd=void 0}settleText(e){let{textarea:t}=this,{element:n,text:r}=this.drawingContext;if(!e||!t||!F(r))return;let i=w()||n?.holdsTextBox?void 0:this.getGrownHeight(e.lines,this.countLines());i===void 0?(t.value=e.value,t.setSelectionRange(e.selectionStart,e.selectionEnd,e.selectionDirection)):(this.keepUndo(e),i>(r.height??0)&&(this.textUndo=void 0),this.textTaken=this.getTextNow(),i!==r.height&&(r.height=i,O(n)))}render(){let{context:e,previewContext:t,text:n}=this.drawingContext;this.editingActive&&!n.active&&this.commitTextBox(),this.style.display=n.active?`block`:`none`,!this.editingActive&&n.active?(this.forgetText(),this.giveKeysBack(),this.measureRoom()):n.active&&this.measureRoomAgain(),this.editingActive=n.active;let r=!mp()&&!this.keys.isLost;return e&&t&&n.active&&r&&(this.textarea?.focus({preventScroll:!0}),this.textarea?.scroll(0,0)),g`<textarea style="${E(this.getTextAreaStyle())}"></textarea>
      <div class="caret" hidden></div>
      <paint-context-menu
        label="Text"
        .entries="${pp}"
        .drawingContext="${this.drawingContext}"
        .position="${this.menuPosition}"
        @close-context-menu="${()=>this.menuPosition=void 0}"
      ></paint-context-menu>`}updated(e){super.updated(e),this.drawingContext.text.active&&this.drawPreview(),this.updateCaret()}updateCaret(){let{caret:e,textarea:t}=this,{previewContext:n}=this.drawingContext;if(!e||!t||!n)return;let r=this.shadowRoot?.activeElement===t;if(e.hidden=!this.drawingContext.text.active||!this.hasRoom||this.isTooNarrowForCaret()||!r&&!this.keys.showsCaret,e.hidden)return;let i=this.getLines(),a=this.getCaret(),o=Cp(i,a),s=a.index-i[o].start,{font:c,pitch:l}=this.getFont();n.font=c;let{width:u}=n.measureText(i[o].text.slice(0,s)),{x:d=0,y:f=0,width:p=0}=this.drawingContext.text,m=d+Sp(u,p);e.style.transform=`translate(${m}px, ${f+o*l}px)`,e.style.height=`${l}px`;for(let t of e.getAnimations())t.currentTime=0}isTooNarrowForCaret(){let{previewContext:e,text:t}=this.drawingContext;return!!e&&Eo(t.width??0,Ko(e,t))}getFont(){let{previewContext:e,text:t}=this.drawingContext;if(e)return Wo(e,t);let n=Vo(t.size);return{font:``,pixels:n,pitch:n,baseline:n}}countLines(e=this.textarea?.value??``){return e?this.getLines(e).length:0}getLines(e=this.textarea?.value??``){let{previewContext:t,text:n}=this.drawingContext;return t?(t.font=this.getFont().font,hp(e,(n.width??0)-2,e=>t.measureText(e).width)):hp(e,1/0,()=>0)}getTextAreaStyle(){let{width:e,height:t,x:n,y:r,font:i,bold:a,italic:o,underline:s}=this.drawingContext.text,{pixels:c,pitch:l}=this.getFont();return{width:`${e}px`,height:`${t}px`,transform:`translate(${n}px, ${r}px)`,"font-family":Ro(i),"font-size":`${c}px`,"font-weight":a?`bold`:`normal`,"font-style":o?`italic`:`normal`,"text-decoration":s?`underline`:`none`,"line-height":`${l}px`}}drawPreview(){this.drawingContext.previewContext&&(j(this.drawingContext.previewContext),this.drawTextBox(this.drawingContext.previewContext),this.drawSelection(this.drawingContext.previewContext))}commitTextBox(){this.editingActive&&!this.drawingContext.text.active&&this.textarea&&this.drawingContext.previewContext&&this.drawingContext.context&&(this.editingActive=!1,j(this.drawingContext.previewContext),this.textarea.value!==``&&this.drawTextBox(this.drawingContext.context),this.textarea.value=``,this.endTextBox(),this.drawingContext.history?.commitIfChanged())}discardTextBox(){let{previewContext:e,text:t}=this.drawingContext;this.editingActive&&this.textarea&&(this.editingActive=!1,t.active=!1,fo(this.drawingContext),j(e),this.textarea.value=``,this.endTextBox(),O(this.drawingContext.element))}endTextBox(){N(this.drawingContext.element),this.updateCaret()}drawTextBox(e){let{x:t=0,y:n=0,width:r=0,height:i=0}=this.drawingContext.text;if(this.drawingContext.drawOpaque&&(e.fillStyle=this.drawingContext.colors.secondary,e.fillRect(t,n,r,i)),!this.hasRoom)return;let a=k(this.drawingContext.colors.primary,1,this.drawingContext);if(!this.drawingContext.blackAndWhite){this.drawLetters(e,t,n,a);return}let o=document.createElement(`canvas`);o.width=r,o.height=i;let s=o.getContext(`2d`),c=A(a);if(!s||!c||r<=0||i<=0)return;this.drawLetters(s,0,0,a);let l=e.getImageData(t,n,r,i);Sr(s.getImageData(0,0,r,i).data,l.data,c),e.putImageData(l,t,n)}drawLetters(e,t,n,r){let{width:i=0,height:a=0}=this.drawingContext.text,o=this.getLines(),{font:s,pitch:c,baseline:l}=Wo(e,this.drawingContext.text);e.save(),e.beginPath(),e.rect(t,n,i,a),e.clip(),e.font=s,e.fillStyle=r,o.forEach(({text:r},i)=>{let a=e.measureText(r).width,o=n+i*c+l;e.fillText(r,t+1,o),this.drawingContext.text.underline&&e.fillRect(t+1,o+1,a,1)}),e.restore()}getCaret(){let{textarea:e}=this;if(!e)return{index:0};let{selectionStart:t,selectionEnd:n,selectionDirection:r}=e,i=r===`backward`?t:n;return{index:i,atLineEnd:this.caretAtLineEnd===i}}getAnchor(){let{textarea:e}=this;return e?e.selectionDirection===`backward`?e.selectionEnd:e.selectionStart:0}select(e,t){let{textarea:n}=this;if(!n)return;this.takeKeys(),this.caretAtLineEnd=t.atLineEnd?t.index:void 0;let r=t.index<e;n.setSelectionRange(Math.min(e,t.index),Math.max(e,t.index),r?`backward`:`forward`),this.drawPreview(),this.updateCaret()}getMeasure(){let{previewContext:e}=this.drawingContext;if(!e)return()=>0;let{font:t}=this.getFont();return n=>(e.font=t,e.measureText(n).width)}onKeyDown(e){let t=w()||e.isComposing?void 0:Hp(e);t&&(e.stopPropagation(),this.drawingContext.element?.holdsTextBox?e.preventDefault():t.type===`native`||t.type===`paste`&&Gp(e,em())||(e.preventDefault(),this.runCommand(t)))}async runCommand(e){let{textarea:t}=this;if(t)switch(e.type){case`move`:{let n=jp(t.value,this.getLines(),this.getCaret(),e.move,this.getMeasure());this.select(e.extend?this.getAnchor():n.index,n);return}case`insert`:this.changeText(t.selectionStart,t.selectionEnd,e.text);return;case`deleteToLineEnd`:this.deleteToLineEnd();return;case`undo`:this.undo();return;case`cut`:await this.cut();return;case`copy`:await this.copy();return;case`paste`:await this.paste();return;case`selectAll`:this.selectAll();return}}deleteToLineEnd(){let e=this.getLines(),t=this.getCaret(),{start:n,text:r}=e[Cp(e,t)];t.index<n+r.length&&this.changeText(t.index,n+r.length,``)}changeText(e,t,n,r=[e+n.length,e+n.length],i=!0){let{textarea:a}=this,o=this.getTextNow();if(!a||!o||w())return!1;let s=o.value.slice(0,e)+n+o.value.slice(t);if(this.getGrownHeight(o.lines,this.countLines(s))===void 0)return!1;let c=this.textUndo;return this.takeKeys(),a.value=s,a.setSelectionRange(...r,`forward`),this.caretAtLineEnd=void 0,this.settleText(o),i||(this.textUndo=c),this.drawPreview(),this.updateCaret(),!0}keepUndo(e){let t=this.textarea?.value;t!==void 0&&t!==e.value&&(this.textUndo=qp(this.textUndo,Kp(e.value,t,e.selectionStart)))}releaseKeys(){this.loseKeys(zp(`released`))}loseKeys(e){this.keys=e,mp()&&$p(),this.textarea?.blur(),this.updateCaret()}blockKeys(){this.loseKeys(zp(`blocked`))}selectAllWithoutKeys(){let{textarea:e}=this;this.loseKeys(zp(`sizeMessage`)),e&&this.select(e.value.length,{index:0})}giveKeysBack(){this.keys=zp(`click`)}takeKeysToFontsWindow(){this.drawingContext.text.active&&mp()&&(this.keys=zp(`fontsWindow`)),this.updateCaret()}blocksTextCommands(){return this.keys.blocksTextCommands}takeKeys(){!this.keys.isLost&&!mp()&&this.textarea?.focus({preventScroll:!0})}keepsShortcuts(){return this.keys.keepsShortcuts}hasSelection(){let{textarea:e}=this;return!!e&&e.selectionStart!==e.selectionEnd}undo(){if(this.blocksTextCommands())return;let{textarea:e,textUndo:t}=this;if(!e||!t)return;let{selectionStart:n,selectionEnd:r,undo:i}=Jp(e.value,t),{start:a,inserted:o}=t;this.changeText(a,a+o.length,t.removed,[n,r],!1)&&(this.textUndo=i)}getSelectedText(){let{textarea:e}=this;return e?e.value.slice(e.selectionStart,e.selectionEnd):``}async copy(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection())}async writeSelection(){let e=this.getSelectedText();if(!e)return!1;try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}async cut(){this.blocksTextCommands()||(this.takeKeys(),await this.writeSelection()&&this.clearSelection())}async paste(){if(this.blocksTextCommands())return;let{textarea:e}=this,t=``;try{t=await navigator.clipboard.readText()}catch{}e&&t&&this.changeText(e.selectionStart,e.selectionEnd,t.split(/\r\n?/).join(`
`))}clearSelection(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.hasSelection()&&this.changeText(e.selectionStart,e.selectionEnd,``)}selectAll(){if(this.blocksTextCommands())return;let{textarea:e}=this;e&&this.select(0,{index:e.value.length})}listenToPointer(e){e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),e.addEventListener(`mousedown`,e=>this.onMouseDown(e)),e.addEventListener(`pointermove`,e=>{this.dragAnchor!==void 0&&e.buttons&1&&this.select(this.dragAnchor,this.getCaretAtPointer(e))});for(let t of[`pointerup`,`pointercancel`])e.addEventListener(t,()=>this.dragAnchor=void 0)}getPointInBox({clientX:e,clientY:t}){let{left:n,top:r}=this.textarea?.getBoundingClientRect()??{left:0,top:0};return{x:Math.floor(e-n),y:Math.floor(t-r)}}getCaretAtPointer(e){let{x:t,y:n}=this.getPointInBox(e);return Np(this.getLines(),t,n,this.getFont().pitch,this.getMeasure())}onPointerDown(e){let{textarea:t}=this;t&&!w()&&(e.button===2?(e.preventDefault(),this.keys.isLost||t.focus({preventScroll:!0}),this.menuPosition={x:e.clientX,y:e.clientY}):e.button===0&&t.setPointerCapture(e.pointerId))}onMouseDown(e){let{textarea:t}=this;if(e.preventDefault(),!t||w()||e.button!==0)return;if(this.giveKeysBack(),t.focus({preventScroll:!0}),e.detail===2){let{x:n,y:r}=this.getPointInBox(e),{start:i,end:a}=Fp(t.value,this.getLines(),n,r,this.getFont().pitch,this.getMeasure());this.select(i,{index:a});return}let n=this.getCaretAtPointer(e),r=e.shiftKey?this.getAnchor():n.index;this.select(r,n),this.dragAnchor=r}drawSelection(e){let{textarea:t}=this,{x:n=0,y:r=0,width:i=0,height:a=0}=this.drawingContext.text;if(!t||!this.hasRoom||!this.hasSelection())return;let o=this.getLines(),{font:s,pitch:c,baseline:l}=Wo(e,this.drawingContext.text),u=Ip(o,t.selectionStart,t.selectionEnd,this.getMeasure());e.save(),e.beginPath(),e.rect(n,r,i,a),e.clip();for(let{line:t,left:i,right:a}of u){let u=r+t*c;e.save(),e.beginPath(),e.rect(n+i,u,a-i,c),e.clip(),pa(e,Xp),e.fillRect(n+i,u,a-i,c),e.font=s,pa(e,Zp),e.fillText(o[t].text,n+1,u+l),e.restore()}e.restore()}};C([b()],Qp.prototype,`drawingContext`,void 0),C([S(`textarea`)],Qp.prototype,`textarea`,void 0),C([S(`div.caret`)],Qp.prototype,`caret`,void 0),C([x()],Qp.prototype,`menuPosition`,void 0),Qp=C([y(`paint-text-area`)],Qp);function $p(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;e?.blur()}function em(){return/Mac/.test(navigator.platform)}var tm=class extends v{static get styles(){return o`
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
    `}constructor(){super(),this.addEventListener(`pointerenter`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{detail:this.tool?.helpText??``,bubbles:!0,composed:!0}))),this.addEventListener(`pointerleave`,()=>this.dispatchEvent(new CustomEvent(`set-help-text`,{bubbles:!0,composed:!0})))}render(){return g`
      <div class="wrapper">
        <div
          class="tool"
          style="${E({"background-position":this.tool?.imagePosition})}"
        ></div>
      </div>
    `}};C([b()],tm.prototype,`tool`,void 0),tm=C([y(`paint-tool`)],tm);var nm=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.options=[{size:9,selectionWidth:17,width:11,height:10,path:`M5,1h1v2h2V1h1v4h1V4h1v2H9V5H6v1h1V5h1v1h1v1h2v1h-1v1H9v1H8V8h1V7H7v1H6v1h1v1H6V9H4v1H3V9h1V8H3V7h2V6H4v1H3V5h2V4h1V3H5v1H4v1H3V4h1V3H3V2h1v1h1V1z`},{size:17,selectionWidth:22,width:18,height:16,path:`M8,0h1v1h1V0h3v1h-3v1h1v1h1V2h1v2h1V3h1V1h1v1h-1v2h-1v1h3V3h1v2h-1v2h-1v1h1v1h-3V7h1V6h-1V5h-2v1h1v3h1v7h-4v-2h1v2h1v-1h1v1h1v-3h-1v-1h1v-1h-2V7H9v1h2V7h1v2h-1v1h1v1h-1v1H9v-2H7v1H6v1h1v2h2v1H7v-1H6v-2H5v1H3v1H2v-1h1v-1h1v-1H3v-1h2v1h1v-1H5V9H4V8h1v1h3V8H6V7H3v1H2V7h1V6h3V4H4V3h1V2h1v2h1v3h1V4h1V3h1v2h1V3h-1V2H9V1H8V0z`},{size:25,selectionWidth:24,width:24,height:24,path:`M14,0v1h-1V0v2h1v2h3v1h2V4h3v1h-1V4h-1v1h-1v2h1v1h2V7h1v1h-2v1h1v1h-1V9h-1v1h-1V9h1V8h-2V6h-1v1h-2v2h-2V8h-1v2h2V9h2V7h1v1h1v1h-1v2h7v1h-1v-1h-2v1h1v2h1v1h-1v-2h-1v-1h-1v-1h-1v1h-1v1h-1v1h1v1h2v2h4v1h-2v4h-1v-2h-6v-2h1v1h-1v1h3v-1h1v1h2v1h1v-3h1v-1h-5v-1h1v-1h-3v-3h-1v2h-1v1h1v1h-2v3h1v1h-1v1h1v1h-1v-1h-2v-1h1v1h1v-2h-2v-1H9v1H8v1h1v1h1v1H8v-1H3v-2H2v-4h1v1H2v2h1v2h1v1h2v-2H4v-2h1v-2h1v-1H5v-1h1v1h1v-1h1v-1h3v1h1v1H9v-1H8v1H7v1H6v2H5v1h1v1h2v-1h1v-1H8v-1h1v-1H8v-1h1v1h3v1H9v1h2v1h1v-2h1v-1h-1v-1h1v-2h1v-1h-1v1h-2v-1H9v-1H8v1H5v1H2v1H1v-1h1v-1h1v1h1V9H0V8h1v1h2V5h3V3H4V2h4v1H7v3H4v2h1v2h3V8H7V7H6v1H5V6h2v1h1v1h1v2h1V9h1V7H9V6H7V5h2V4h1V2H9V1h2v3h2V0H14z`}]}static get styles(){return o`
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
    `}render(){let{airbrushSize:e}=this.drawingContext;return g`
      <ul>
        ${this.options.map(({size:t,selectionWidth:n,width:r,height:i,path:a})=>g`
            <li
              class="${e===t?`selected`:``}"
              style="${E({width:`${n}px`})}"
              @click="${()=>this.setSize(t)}"
            >
              <svg
                style="${E({width:`${r}px`,height:`${i}px`})}"
              >
                <path d="${a}"></path>
              </svg>
            </li>
          `)}
      </ul>
    `}setSize(e){this.drawingContext.airbrushSize=e,O(this)}};C([b({type:Object})],nm.prototype,`drawingContext`,void 0),nm=C([y(`paint-tool-airbrush`)],nm);var rm=class extends v{static get styles(){return o`
      :host {
        background-color: var(--button-face);
        padding-right: 1px;
      }
    `}render(){return g`<slot></slot>`}};rm=C([y(`paint-tool-bar`)],rm);var im=class extends v{constructor(...e){super(...e),this.drawingContext=I}static get styles(){return o`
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
    `}render(){return g`
      ${Cs.map(e=>g` <paint-tool
            .tool=${e}
            title="${e.tooltip}"
            class="${this.drawingContext?.tool===e?`active`:``} ${e.instance?``:`unavailable`}"
            @click="${()=>this.selectTool(e)}"
          ></paint-tool>`)}
      <paint-inset-container>
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
    `}selectTool(e){(e!==gs||this.drawingContext.magnifierSize===1)&&(this.drawingContext.text.active=!1,fo(this.drawingContext),ws(this.drawingContext.tool)&&(this.drawingContext.previousEditingTool=this.drawingContext.tool),this.drawingContext.tool===e&&[ds,fs].includes(e)?this.drawingContext.tool=this.drawingContext.previousEditingTool:this.drawingContext.tool=e,O(this))}getToolHtml(e){return ds===e?g` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`:[_s,vs].includes(e)?g` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`:[ys,xs,bs,Ss].includes(e)?g` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`:[ss,cs,gs].includes(e)?g` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`:ls===e?g` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`:ms===e?g` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`:hs===e?g` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`:fs===e?g` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`:``}};C([b()],im.prototype,`drawingContext`,void 0),C([b({attribute:!1})],im.prototype,`tool`,void 0),im=C([y(`paint-tool-box`)],im);var am=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.brushConfigs=[{type:`circle`,sizes:[{value:7,path:`M3,0h3v1h1v1h1v3H7v1H6v1H3V6H2V5H1V2h1V1h1z`},{value:4,path:`M3,2h2v1h1v2H5v1H3V5H2V3h1z`},{value:1,path:`M4,3h1v1h-1z`}]},{type:`square`,sizes:[{value:8,path:`M0,0H8V8H0z`},{value:5,path:`M2,1H7V6H2z`},{value:2,path:`M3,3H5V5H3z`}]},{type:`forward-diagonal`,sizes:[{value:8,path:`M8,0H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0v1h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0z`},{value:5,path:`M7,1H6v1H5v1H4v1H3v1H2v1h1V5h1V4h1V3h1V2h1z`},{value:2,path:`M3,5H4V4H5V3H4V4H3z`}]},{type:`backward-diagonal`,sizes:[{value:8,path:`M0,0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0V0z`},{value:5,path:`M2,1h1v1h1v1h1v1h1v1h1v1H6V5H5V4H4V3H3V2H2z`},{value:2,path:`M3,3h1v1h1v1H4V4H3z`}]}]}static get styles(){return o`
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
    `}render(){return g`${this.brushConfigs.map(({type:e,sizes:t})=>t.map(({value:t,path:n})=>g`<div
            @click=${()=>this.onSelect(e,t)}
            class="${this.drawingContext.brush.size===t&&this.drawingContext.brush.type===e?`selected`:``}"
          ><svg viewBox="0 0 8 8"><path d="${n}"></svg>
          <div class="selection"></div>
        </div>`))}`}onSelect(e,t){this.drawingContext.brush.type=e,this.drawingContext.brush.size=t,O(this)}};C([b()],am.prototype,`drawingContext`,void 0),am=C([y(`paint-tool-brush`)],am);var om=class extends v{constructor(...e){super(...e),this.drawingContext=I}static get styles(){return o`
      :host {
        display: block;
      }
    `}render(){this.style.backgroundColor=this.drawingContext?.previewColor??`transparent`}};C([b()],om.prototype,`drawingContext`,void 0),om=C([y(`paint-tool-color-preview`)],om);var sm=class extends v{constructor(...e){super(...e),this.drawingContext=I}static get styles(){return o`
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
    `}render(){return g`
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
    `}getClasses(e){return[...e===this.drawingContext.drawOpaque?[`selected`]:[],...e?[`opaque`]:[`transparent`]].join(` `)}selectValue(e){this.drawingContext.drawOpaque=e,O(this)}};C([b()],sm.prototype,`drawingContext`,void 0),sm=C([y(`paint-tool-draw-opaque`)],sm);var cm=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.eraserSizes=[4,6,8,10]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.eraserSizes.map(e=>g`
            <li
              class="${e===this.drawingContext.eraserSize?`selected`:``}"
              @click="${()=>this.selectSize(e)}"
            >
              <div class="selection-wrapper">
                <div
                  class="size"
                  style="${E(this.getStyle(e))}"
                ></div>
              </div>
            </li>
          `)}
      </ul>
    `}getStyle(e){return{width:`${e}px`,height:`${e}px`}}selectSize(e){this.drawingContext.eraserSize=e,O(this)}};C([b()],cm.prototype,`drawingContext`,void 0),cm=C([y(`paint-tool-eraser-size`)],cm);var lm=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.fillStyles=[{stroke:!0,fill:!1},{stroke:!0,fill:!0},{stroke:!1,fill:!0}]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.fillStyles.map(e=>g`
            <li
              class="${this.isSelected(e)?`selected`:``}"
              @click="${()=>this.onSelect(e)}"
            >
              <div class="item ${this.getClasses(e)}"></div>
            </li>
          `)}
      </ul>
    `}isSelected({stroke:e,fill:t}){return e===this.drawingContext.fillStyle.stroke&&t===this.drawingContext.fillStyle.fill}getClasses({stroke:e,fill:t}){return[...e?[`stroke`]:[],...t?[`fill`]:[]].join(` `)}onSelect(e){this.drawingContext.fillStyle=e,O(this)}};C([b()],lm.prototype,`drawingContext`,void 0),lm=C([y(`paint-tool-fill-style`)],lm);var um=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.lineWidths=[1,2,3,4,5]}static get styles(){return o`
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
    `}render(){return g`
      <ul>
        ${this.lineWidths.map(e=>g` <li
              @click="${()=>this.onUpdateWidth(e)}"
              class="${this.drawingContext.lineWidth===e?`selected`:``}"
            >
              <div style="${E({height:`${e}px`})}"></div>
            </li>`)}
      </ul>
    `}onUpdateWidth(e){this.drawingContext.lineWidth=e,O(this)}};C([b()],um.prototype,`drawingContext`,void 0),um=C([y(`paint-tool-line-width`)],um);var dm=class extends v{constructor(...e){super(...e),this.drawingContext=I,this.selectedMagnifierSize=0,this.selections=[{path:`M3,0H4V9H3V2H1V1H3zM7,3V5H8V7H7V9H8V7h2V9h1V7H10V5h1V3H10V5H8V3zM19,5h1V6H19z`,magnifierSize:1},{path:`M0,1H1V0H4V1H5V4H4V5H3V6H2V7H1V8H5V9H0V7H1V6H2V5H3V4H4V1H1V2H0zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM18,4h2V6H18z`,magnifierSize:2},{path:`M1,0h3v1h1v1H4V1H1v3h3v1h1v3H4v1H1V8h3V5H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zM16,2h6V8H16z`,magnifierSize:6},{path:`M1,0h3v1h1v3H4v1h1v3H4v1H1V8h3V5H1v3H0V5h1V4h3V1H1v3H0V1h1zM6,3V5H7V7H6V9H7V7H9V9h1V7H9V5h1V3H9V5H7V3zm9-2h8V9H15z`,magnifierSize:8}]}static get styles(){return o`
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
    `}connectedCallback(){super.connectedCallback(),this.selectedMagnifierSize=this.drawingContext.magnifierSize}render(){return g` <ul>
      ${this.selections.map(e=>g`<li
            @mousedown="${()=>this.onUpdateMagnifierSize(e.magnifierSize)}"
            class="${this.selectedMagnifierSize===e.magnifierSize?`selected`:``}"
          >
            <svg viewBox="0 0 23 9"><path d="${e.path}" /></svg>
          </li>`)}
    </ul>`}onUpdateMagnifierSize(e){ns(this.drawingContext,e),this.drawingContext.tool=this.drawingContext.previousEditingTool,O(this)}};C([b()],dm.prototype,`drawingContext`,void 0),dm=C([y(`paint-tool-magnifier-size`)],dm),document.querySelector(`paint-app`)?.addEventListener(`titlechange`,e=>document.title=`${e.detail.title} - Paint`),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`/sw.js`));