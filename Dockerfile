FROM httpd:2.4.66-alpine3.22@sha256:013d7e33ab47202ad60c282fbf9a32e063919571328d0adf59f54e5b0d829523

RUN sed -i \
    -e 's/^#LoadModule rewrite_module /LoadModule rewrite_module /' \
    -e '/^<Directory "\/usr\/local\/apache2\/htdocs">$/,/^<\/Directory>$/s/AllowOverride None/AllowOverride All/' \
    /usr/local/apache2/conf/httpd.conf

WORKDIR /usr/local/apache2/htdocs
COPY .htaccess *.html *.css *.js favicon.ico ./
COPY assets/ ./assets/
COPY fonts/ ./fonts/
COPY project/ ./project/
COPY testing/ ./testing/
COPY vendor/ ./vendor/
