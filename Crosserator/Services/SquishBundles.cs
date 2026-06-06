using Microsoft.AspNetCore.Html;

namespace Crosserator.Services
{
    // Replaces the old SquishIt bundler. Returns plain <script>/<link> tags;
    // no server-side minification or concatenation — serve pre-compiled assets directly.
    public static class SquishBundles
    {
        public static HtmlString BaseCss() =>
            new HtmlString("<link rel=\"stylesheet\" href=\"/assets/css/aaa-ap.css\" />");

        public static HtmlString BaseJs()
        {
            string vue = AppSettings.IsProduction ? "vue.min.js" : "vue.js";
            return new HtmlString(
                Tag("script", "/assets/js/lib/rpk-utilities.js") +
                Tag("script", "/assets/js/npmlib/jquery.js") +
                Tag("script", "/assets/js/lib/dwb-pubsub.js") +
                Tag("script", "/assets/js/npmlib/lodash.js") +
                Tag("script", "/assets/js/lib/parsley-2.0.7.js") +
                Tag("script", "/assets/components/sweet-alert/sweet-alert.js") +
                Tag("script", "/assets/components/carousel-modal/js/bootstrap-carousel.js") +
                Tag("script", "/assets/components/carousel-modal/js/ap-modal-carousel.js") +
                Tag("script", "/assets/js/npmlib/toastr.js") +
                Tag("script", $"/assets/js/npmlib/{vue}"));
        }

        public static HtmlString ApJs() =>
            new HtmlString(
                Tag("script", "/assets/js/ap/ap-ui.js") +
                Tag("script", "/assets/js/ap/ap-vw-seedcrosslist.js") +
                Tag("script", "/assets/js/ap/ap-vw-displayedit.js") +
                Tag("script", "/assets/js/ap/ap-vw-crossedit.js") +
                Tag("script", "/assets/js/ap/ap-vw-pollenlist.js") +
                Tag("script", "/assets/js/ap/ap-vw-filter.js") +
                Tag("script", "/assets/js/ap/ap.js"));

        public static HtmlString ApAccountManageJs() =>
            new HtmlString(
                Tag("script", "/assets/js/ap/ap-page-account-manage.js") +
                Tag("script", "/assets/js/ap/ap.js"));

        public static HtmlString ApAdminJs() =>
            new HtmlString(
                Tag("script", "/assets/js/ap/ap-page-admin-picaudit.js") +
                Tag("script", "/assets/js/ap/ap.js"));

        private static string Tag(string type, string path) =>
            type == "script"
                ? $"<script src=\"{path}\"></script>"
                : $"<link rel=\"stylesheet\" href=\"{path}\" />";
    }
}
